"""The tide gate and its matching astrolabe tower, in Blender's Z-up space."""
from math import cos, sin, pi, tau

from kit import box, drum, mesh, part

NAVY = 0x202640
BRASS = 0xC37A30
GOLD = 0xFFC759
LIGHT = 0xFFEB99


def _polar(radius, angle, y):
    return (radius * cos(angle), y, 1 + radius * sin(angle))


def _rim(inner, outer, y, depth, color, start=0, end=tau, steps=32):
    """A curved, extruded band of stone or brass in the plane of the portal."""
    verts, faces = [], []
    for i in range(steps + 1):
        angle = start + (end - start) * i / steps
        verts.extend((_polar(inner, angle, y), _polar(outer, angle, y),
                      _polar(outer, angle, y + depth), _polar(inner, angle, y + depth)))
        if i:
            k = 4 * (i - 1)
            for j in range(4):
                a, b = k + j, k + (j + 1) % 4
                faces.append((a, b, b + 4, a + 4))
    if end - start < tau:
        k = 4 * steps
        faces.extend(((0, 3, 2, 1), (k, k + 1, k + 2, k + 3)))
    mesh(verts, faces, color)


def _jewel(pos, width, depth, height, color):
    x, y, z = pos
    corners = [(x + width, y, z), (x, y, z + height),
               (x - width, y, z), (x, y, z - height),
               (x, y - depth, z), (x, y + depth, z)]
    mesh(corners, [(i, (i+1) % 4, 4) for i in range(4)] +
         [((i+1) % 4, i, 5) for i in range(4)], color)


def _vortex():
    # Recessed basin. The concentric facets brighten towards the lip, leaving
    # the centre dark enough for the orange slimes to read at their spawn.
    stops = [(.02, .05), (.24, .01), (.44, -.04), (.59, -.09),
             (.68, -.12), (.745, -.14), (.77, -.15)]
    for (r0, y0), (r1, y1), color in zip(stops, stops[1:], (
            0x1E0E49, 0x341062, 0x5E1DAB, 0x862FEA, 0xB968FF, 0xFFCAFF)):
        verts = [_polar(r, tau*i/32, y) for i in range(32)
                 for r, y in ((r0, y0), (r1, y1))]
        mesh(verts, [(i, i+1, (i+3) % 64, (i+2) % 64)
                     for i in range(0, 64, 2)], color)

    # Three tapering comet trails. Their depth follows the funnel.
    for j in range(3):
        points = []
        for i in range(17):
            t = i / 16
            angle = j * tau / 3 + t * 3.4
            radius = .135 + t * .565
            width = .042 * sin(pi*t) + .003
            for r in (radius - width, radius + width):
                points.append(_polar(r, angle, -.055 - r*r*.25))
        mesh(points, [(i, i+1, i+3, i+2) for i in range(0, 32, 2)], 0xDB86FF)
        _jewel(_polar(.585, angle - .56, -.16), .043, .019, .08, 0xFFEAFF)


def gate():
    # The back plate closes the tunnel when seen from behind.
    drum((0, .175, 1), .89, .89, .22, 0x311D52, sides=32, rot=(pi/2, 0, 0))
    _rim(.747, .97, -.19, .39, 0x342651)
    for i in range(16):
        angle = i * tau / 16
        _rim(.79, 1, -.227, .46, (0x59447C, 0x72568D)[i % 2],
             angle - .18, angle + .18, 2)
        if 1 <= i <= 7:
            _jewel(_polar(.896, angle, -.238), .043, .044, .071, 0xECADFF)
    _rim(.751, .791, -.246, .08, GOLD)
    _rim(.967, .994, -.239, .03, BRASS)
    with part("vortex", (0, -.1, 1)):
        _vortex()

    for side in (-1, 1):
        x = .875 * side
        box((x, 0, .102), (.554, .86, .204), NAVY, bevel=.038)
        box((x, 0, .22), (.485, .76, .064), GOLD)
        box((x, 0, .373), (.383, .671, .25), 0x58407F)
        box((x, -.345, .39), (.239, .04, .203), NAVY)
        _jewel((x, -.38, .397), .072, .04, .131, LIGHT)
        box((x, 0, .533), (.449, .716, .095), BRASS)
        box((x, 0, .59), (.483, .765, .041), LIGHT)
        # Recurved horns sweep out from either plinth and hug the stone rim.
        arc = (-.47, .8) if side == 1 else (pi-.8, pi+.47)
        _rim(.891, 1.121, -.324, .647, 0x392759, *arc, 8)
        _rim(.96, 1.055, -.347, .038, 0xA051CF, *arc, 8)
        _rim(1.085, 1.129, -.348, .693, GOLD, *arc, 8)
        _jewel((side*.79, -.164, 1.741), .147, .202, .421, BRASS)
        _jewel((side*.79, -.259, 1.761), .103, .14, .341, 0xCF75FF)
        _jewel((side*1.015, -.32, 1.04), .137, .096, .239, GOLD)
        _jewel((side*1.015, -.377, 1.04), .081, .072, .148, 0xFCB1FF)
    _jewel((0, -.135, 1.982), .292, .221, .375, BRASS)
    _jewel((0, -.243, 2.009), .246, .138, .314, LIGHT)
    _jewel((0, -.306, 2.015), .169, .102, .231, 0xAF3DF2)


def tower():
    # Cross-section of a coastal sandstone lantern. Each pair of rings
    # defines a separate ledge, recess or moulding on the octagonal base.
    profile = [
        (0, .706, NAVY), (.111, .68, BRASS), (.153, .631, GOLD),
        (.185, .631, 0xA85C32), (.236, .537, 0xF8C579),
        (.65, .457, 0xB36937), (.692, .528, NAVY), (.738, .587, BRASS),
        (.78, .607, NAVY), (.921, .607, GOLD), (.962, .645, LIGHT),
        (.99, .607, NAVY), (1, .492, None),
    ]
    for (lo, r, color), (hi, top, _) in zip(profile, profile[1:]):
        drum((0, 0, (lo+hi)/2), r, top, hi-lo, color, sides=12)

    def site(a, r, height):
        return (r * sin(a), -r * cos(a), height)

    for i in range(8):
        a = tau*i/8
        rot = (.19, 0, a)
        box(site(a, .487, .447), (.256, .108, .422), NAVY, rot=rot)
        box(site(a, .535, .29), (.264, .112, .051), GOLD, rot=rot)
        box(site(a, .473, .637), (.262, .107, .048), GOLD, rot=rot)
        # Outward spikes alternate with lower catches around the crystal.
        drum(site(a, .53, 1.024), .105, .012, .265 if i%2 else .179, GOLD,
             sides=5, rot=(.235, 0, a))
    with part("inlay", (0, 0, 0)):
        for i in range(8):
            a = tau*i/8
            box(site(a, .536, .463), (.153, .037, .247), 0xFFFFFF, rot=(.19, 0, a))
            box(site(a, .588, .847), (.344, .043, .081), 0xF8FBFF, rot=(0, 0, a))
        drum((0, 0, 1.004), .371, .371, .015, 0xFFFFFF, sides=16)
