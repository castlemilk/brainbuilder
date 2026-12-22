"""Elemental upgrades for Factor fort. Count the fins, moons, sun rays or plumes."""
from math import cos, pi, sin, tau
from kit import ball, box, drum, mesh, part

INK = 0x1D223D
STONE = 0xFFD498
BRONZE = 0xAC5225
BRASS = 0xF59530
GOLD = 0xFFCB50
IVORY = 0xFFF2B8

# Deep shadow, midtone, saturated body, sunlit edge and white glint.
TIDE = (0x043E68, 0x007E9B, 0x02CFBF, 0x58FFF0, 0xD2FFFF)
MOON = (0x39206A, 0x6231AF, 0x9C4AF3, 0xCE8DFF, 0xFBE7FF)
SUN = (0x8B3412, 0xEA6111, 0xFFAB04, 0xFFE441, 0xFFFFBD)
FIRE = (0x570D2D, 0xB11023, 0xFF3618, 0xFF7823, 0xFFDF61)
PIVOT = (0, 0, 1.8)


def radial(angle, radius, z, tangent=0):
    """The local frame starts on the camera side and winds counterclockwise."""
    return (radius*sin(angle) + tangent*cos(angle),
            -radius*cos(angle) + tangent*sin(angle), z)


def angles(n, offset=0):
    return [offset + tau*i/n for i in range(n)]


def moulding(sides, rings):
    """Consecutive (height, radius, finish of the course above it) sections."""
    for (z, r, color), (top, end, _) in zip(rings, rings[1:]):
        drum((0, 0, (z+top)*.5), r, end, top-z, color, sides=sides)


def jewel(center, radius, height, sides, colors, twist=0):
    """Cut diagonal facets into a stone with a broad crown and a deep pavilion."""
    x, y, z = center
    def ring(r, dz, phase):
        return [(x+r*radius*cos(a), y+r*radius*sin(a), z+height*dz)
                for a in angles(sides, phase)]
    girdle = ring(1, -.04, twist)
    table = ring(.69, .235, twist + pi/sides)
    top = (x, y, z + height*.5)
    tip = (x, y, z - height*.5)
    for i in range(sides):
        for tri, tint in (
            ((girdle[i], girdle[i-1], tip), 1 + i % 2),
            ((girdle[i-1], girdle[i], table[i-1]), 2 + i % 2),
            ((table[i-1], girdle[i], table[i]), 2 + (i+1) % 2),
            ((table[i-1], table[i], top), 4 if i % 3 == 0 else 3),
        ):
            mesh(tri, [(0, 1, 2)], colors[tint])


def ribbon(sections, colors):
    """Connect a sequence of four-point cross sections with four painted faces."""
    for k, tint in enumerate(colors):
        points = [p for row in sections for p in (row[k], row[(k+1) % 4])]
        mesh(points, [(i, i+1, i+3, i+2) for i in range(0, len(points)-2, 2)], tint)
    mesh(sections[0], [(3, 2, 1, 0)], colors[0])
    mesh(sections[-1], [(0, 1, 2, 3)], colors[2])


def plume(a, path, colors):
    # Diamond sections cut a continuous ridge into each blade.
    sections = []
    for r, z, half_width, thickness, sweep in path:
        sections.append([radial(a, r+thickness, z, sweep),
                         radial(a, r, z, sweep+half_width),
                         radial(a, r-thickness, z, sweep),
                         radial(a, r, z, sweep-half_width)])
    ribbon(sections, colors)


def base(n, palette, sides):
    """Carved masonry base with arched enamel windows and a gilt lip."""
    dark, mid, hue, light, _ = palette
    moulding(sides, [
        (0, .707, INK), (.104, .672, BRONZE), (.147, .633, GOLD),
        (.184, .64, dark), (.24, .55, STONE), (.78, .45, BRONZE),
        (.83, .49, BRASS), (.858, .538, GOLD), (.902, .538, dark),
        (.98, .48, mid), (1.025, .39, INK), (1.064, .34, None),
    ])
    for a in angles(n):
        frame = (.182, 0, a)
        box(radial(a, .496, .49), (.273, .102, .475), dark, rot=frame)
        box(radial(a, .54, .505), (.174, .058, .379), hue, rot=frame)
        box(radial(a, .572, .517), (.062, .024, .283), light, rot=frame)
        box(radial(a, .539, .304), (.31, .145, .056), GOLD, rot=frame)
        box(radial(a, .465, .717), (.296, .144, .063), IVORY, rot=frame)
        jewel(radial(a, .515, .72), .071, .203, 4, palette)
    drum((0, 0, 1.082), .281, .248, .037, light, sides=sides)


def twin():
    base(4, TIDE, 12)
    # Twin streams start on opposite sides of the reservoir. Each stream
    # twists into an upright fin, threaded with a narrow golden spine.
    for start in (-pi/2, pi/2):
        sections = []
        trim = []
        for i in range(17):
            t = i / 16
            a = start - 2.32 * (1-t)**1.52
            z = .16 + 1.81*t
            r = .583 + .127*sin(t*pi) - .19*t**8
            w = .214*(1-t**6) + .01
            d = .097*(1-t**6) + .007
            sections.append([radial(a, r+d, z), radial(a, r, z, w),
                             radial(a, r-d, z), radial(a, r, z, -w)])
            trim.append([radial(a, r+d+.019, z), radial(a, r+d-.003, z, .032),
                         radial(a, r+d-.033, z), radial(a, r+d-.003, z, -.032)])
        ribbon(sections, [TIDE[2], TIDE[4], TIDE[3], TIDE[1]])
        ribbon(trim, [IVORY, BRASS, BRASS, GOLD])
        for i in range(3):
            size = .092 - i*.017
            ball(radial(start, .69-i*.053, 1.65+.193*i, .187),
                 (size, size, size*1.17), TIDE[3+i%2], sides=6, rings=4)
    moulding(16, [(1.08, .244, TIDE[1]), (1.18, .337, GOLD),
                  (1.204, .36, TIDE[3]), (1.246, .307, None)])
    with part("twin-crystal", PIVOT):
        for sign in (-1, 1):
            jewel((.149*sign, 0, 1.8 + sign*.084), .172, .704, 4, TIDE, pi/4)


def lunar():
    base(6, MOON, 12)
    # Three radial crescents. The thickness is greatest at mid-arc and
    # diminishes to two narrow gold horns around each floating pearl.
    for a in angles(3, pi):
        moon = []
        for i in range(15):
            t = i / 14
            angle = (t - .5)*2.88
            width = .019 + .193*sin(t*pi)
            y = .407 + .394*cos(angle)
            z = 1.416 + .524*sin(angle)
            outer = (y, z)
            inner = (y-width*cos(angle), z-width*sin(angle))
            moon.append([radial(a, *outer, -.084), radial(a, *outer, .084),
                         radial(a, *inner, .084), radial(a, *inner, -.084)])
        ribbon(moon, [MOON[1], MOON[3], GOLD, MOON[2]])
        jewel(radial(a, .498, 1.411), .118, .334, 6, MOON)
        ball(radial(a, .458, 1.936), (.075, .075, .075), GOLD, sides=6, rings=4)
    # Two intersecting brass armillary hoops with offset stars.
    for sign in (-1, 1):
        orbit = []
        for angle in angles(32) + [tau]:
            z = 1.28 + .225*sin(angle + sign*.6)
            orbit.append([radial(angle, .725, z+.023), radial(angle, .725, z-.023),
                          radial(angle, .68, z-.023), radial(angle, .68, z+.023)])
        ribbon(orbit, [GOLD, IVORY, BRONZE, BRASS])
        for a in angles(3, .54*sign):
            jewel(radial(a, .7, 1.28 + .225*sin(a + sign*.6)), .064, .19, 4, MOON)
    with part("lunar-crystal", PIVOT):
        jewel(PIVOT, .338, .854, 6, MOON)
        for a in angles(3):
            jewel(radial(a, .417, 1.741), .078, .224, 4, MOON)


def solar():
    base(5, SUN, 10)
    # A tapered five-point star deck, with a narrow fluted point at each
    # corner. Its silhouette remains visible when viewed directly overhead.
    for a in angles(5, pi):
        plume(a, [(.372, .558, .118, .07, 0), (.566, 1.002, .254, .122, 0),
                  (.688, 1.176, .19, .121, 0), (.792, 1.44, .013, .016, 0)],
              [SUN[2], GOLD, IVORY, BRONZE])
        plume(a, [(.379, 1.015, .061, .062, 0), (.485, 1.345, .154, .099, 0),
                  (.53, 1.778, .009, .017, 0)], [GOLD, IVORY, SUN[3], BRASS])
        jewel(radial(a, .646, 1.32), .071, .2, 5, SUN)
        jewel(radial(a + pi/5, .54, .943), .091, .248, 5, SUN)
    moulding(10, [(1.02, .345, BRONZE), (1.12, .46, GOLD),
                  (1.195, .475, SUN[3]), (1.247, .38, None)])
    with part("solar-crystal", PIVOT):
        jewel(PIVOT, .336, .839, 5, SUN)
        # Raised rim of the rotating five-ray sun.
        for a in angles(5):
            plume(a, [(.19, 1.68, .044, .054, 0), (.338, 1.828, .114, .125, 0),
                      (.426, 1.97, .008, .01, 0)], [SUN[2], SUN[4], SUN[3], BRASS])


def ember():
    base(7, FIRE, 14)
    # Seven tongues of fire form swept-back wings, with a raised central
    # tail feather and the shortest pair tucked under the bird's throat.
    for a in angles(7, pi):
        rise = .55 - .285*cos(a)
        wing = [
            (.34, .66, .109, .061, -.073), (.554, .859, .229, .098, -.077),
            (.609, 1.06, .214, .132, 0), (.702, 1.114+rise*.54, .135, .089, .092),
            (.655, 1.114+rise*.84, .079, .067, .167),
            (.74, 1.114+rise, .005, .011, .204),
        ]
        plume(a, wing, [FIRE[2], FIRE[3], GOLD, FIRE[1]])
        plume(a, [(r+d*.83, z, w*.375, d*.35, shift) for r, z, w, d, shift in wing[1:-1]],
              [FIRE[4], BRONZE, FIRE[1], BRASS])
    # The bird's breast, stylised hooked beak and raised crest.
    ball((0, -.471, .984), (.24, .201, .311), FIRE[2])
    ball((0, -.567, 1.224), (.216, .169, .185), FIRE[3])
    mesh([(-.127, -.676, 1.245), (.127, -.676, 1.245), (0, -.814, 1.12),
          (0, -.696, 1.325)], [(0, 1, 2), (2, 1, 3), (2, 3, 0), (0, 3, 1)], GOLD)
    for sign in (-1, 1):
        ball((sign*.133, -.679, 1.276), (.047, .036, .039), INK, sides=6, rings=3)
        jewel((sign*.129, -.519, 1.384), .082, .266, 4, FIRE)
    with part("ember-crystal", PIVOT):
        jewel(PIVOT, .364, .871, 7, FIRE)
        for a in angles(7):
            jewel(radial(a, .378, 1.69 + .095*cos(2*a)), .072, .276, 4, FIRE)
