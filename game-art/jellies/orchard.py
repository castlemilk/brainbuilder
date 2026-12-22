"""Orchard jellies. Bodies share a footprint and an upward-looking face.

All coordinates describe the resting pose in metres. The two animated
meshes use local origins at the centre of the eyes and the crest joint.
"""
from math import cos, sin, pi, tau
from kit import ball, beam, drum, mesh, part

INK, EYE, SHINE = 0x37152B, 0x1B1730, 0xFFFFEF
GOLD, SUN, BRASS = 0xFFB72E, 0xFFDD68, 0xA54A1D
AQUA, TEAL = 0x47F3D8, 0x008481
SIDES = (-1, 1)


def polar(r, a, z):
    return r*sin(a), -r*cos(a), z


def join(bottom, top, color, closed=True):
    """Join two contours with the outer surface facing outwards."""
    n = len(bottom)
    faces = []
    for i in range(n if closed else n - 1):
        j = (i + 1) % n
        faces.append((i, j, n+j, n+i))
    mesh(bottom + top, faces, color)


def oval(center, width, height, depth, yaw, pitch, color, sides=10):
    """A rounded applique on a surface that slopes up towards the light."""
    def point(u, v, d):
        r = d*cos(pitch) - v*sin(pitch)
        return (center[0] + u*cos(yaw) + r*sin(yaw),
                center[1] + u*sin(yaw) - r*cos(yaw),
                center[2] + v*cos(pitch) + d*sin(pitch))
    verts = [point(0, 0, depth)]
    faces = []
    for j, (r, h) in enumerate(((.68, .73), (1, 0), (.68, -.73))):
        start = len(verts)
        for i in range(sides):
            a = tau*i/sides
            verts.append(point(width*r*cos(a), height*r*sin(a), depth*h))
            k, m = start+i, start+(i+1) % sides
            faces.append((0, k, m) if j == 0 else (k-sides, k, m, m-sides))
    faces.append(tuple(reversed(range(start, start+sides))))
    mesh(verts, faces, color)
    return point


def jelly(name, palette):
    base, mid, light, cap, blush = palette
    # The six jam-like lobes melt back into a single, slightly leaning dome.
    profile = [
        (0, .384, .10, base), (.036, .471, .114, base), (.106, .495, .115, mid),
        (.171, .489, .072, mid), (.243, .499, .021, mid), (.337, .498, 0, mid),
        (.441, .477, 0, light), (.548, .439, 0, light), (.65, .383, 0, light),
        (.743, .308, 0, light), (.817, .222, 0, cap), (.864, .121, 0, cap),
        (.886, .04, 0, cap),
    ]
    for row, (z, radius, amplitude, color) in enumerate(profile):
        ring = []
        for i in range(36):
            a = tau*i/36
            r = radius*(1 - amplitude*cos(6*a))
            x, y, _ = polar(r, a, z)
            ring.append((x + .048*max(0, z-.53)**2, y*.97, z))
        if row:
            join(previous, ring, color)
        else:
            mesh(ring, [tuple(reversed(range(36)))], base)
        previous = ring
    mesh(ring, [tuple(range(36))], cap)

    # Cheek patches, sun glints and the little curved open mouth remain
    # stationary when the eye mesh is squashed vertically for a blink.
    for side in SIDES:
        oval((side*.304, -.333, .493), .082, .043, .022, side*.72, .42, blush)
        ball((side*.333, -.328, .515), (.016, .012, .016), SHINE, 6, 3)
    oval((-.258, -.177, .74), .075, .029, .016, -.96, .75, SHINE)
    oval((-.327, -.165, .678), .024, .018, .014, -1.05, .67, SHINE, 7)
    oval((.376, -.102, .637), .033, .015, .016, 1.29, .68, SHINE, 7)
    oval((0, -.458, .445), .074, .05, .019, 0, .29, INK)
    oval((0, -.475, .427), .042, .02, .01, 0, .25, 0xFF7381, 8)
    for side in SIDES:
        beam((0, -.468, .466), (.074*side, -.447, .491), .013, INK, 6)

    with part(name + "-eyes", (0, -.371, .598)):
        for side in SIDES:
            center = (side*.171, -.369, .598)
            eye = oval(center, .088, .119, .055, side*.403, .558, EYE, 14)
            oval(eye(0, -.054, .043), .048, .022, .01, side*.403, .47, 0x59518D, 8)
            ball(eye(-.026, .041, .049), (.033, .033, .033), SHINE, 8, 4)
            ball(eye(.033, -.008, .052), (.014, .014, .014), SHINE, 6, 3)


def leaf(side, length, lift):
    """A cupped leaf with a folded spine, shaped in longitudinal sections."""
    rows = []
    for i in range(9):
        t = i/8
        half = .114*sin(pi*t)**.69 + .002
        x = side*length*t
        y = .019 + side*.116*t
        z = .925 + lift*t + .064*sin(pi*t)
        rows.append([(x, y-half, z-.32*half), (x, y, z+.084*half), (x, y+half, z-.62*half)])
    for a, b in zip(rows, rows[1:]):
        for k, tint in enumerate((0x58B834, 0x9CDF3F)):
            patch = [a[k], b[k], b[k+1], a[k+1]]
            if side < 0:
                patch.reverse()
            mesh(patch, [(0, 1, 2, 3)], tint)
            mesh(patch, [(3, 2, 1, 0)], 0x15856A)
    beam(rows[0][1], rows[4][1], .013, 0xD6F071, 5)
    beam(rows[4][1], rows[7][1], .009, 0xD6F071, 5)


def sprout():
    jelly("sprout", (0xDE4A27, 0xFF763C, 0xFF944A, 0xFFB968, 0xFF444A))
    with part("sprout-crest", (0, 0, .838)):
        beam((0, 0, .824), (0, .02, .965), .036, 0x2D8B41)
        leaf(1, .409, .287)
        leaf(-1, .369, .135)
        for i in range(5):
            a = tau*i/5
            ball((.068*sin(a), -.077+.036*cos(a), .964+.055*cos(a)), (.046, .039, .046),
                 0xFFF0C7, 7, 4)
        ball((0, -.108, .977), (.047, .043, .051), GOLD)


def scout():
    jelly("scout", (0xE07014, 0xFF9813, 0xFFB920, 0xFFD85A, 0xFF6833))
    # A rolled scarf with two tails trailing to the left.
    last = []
    for z, r, tint in ((.181, .502, 0xAF1530), (.203, .544, 0xAF1530),
                       (.276, .548, 0xF22B2E), (.305, .544, 0xFF7950), (.332, .483, 0xED3040)):
        ring = [polar(r, a, z+.034*sin(a+.33)) for a in (tau*i/32 for i in range(32))]
        if last:
            join(last, ring, tint)
        last = ring
    ball((-.459, -.238, .24), (.108, .092, .104), 0xE92C39)
    for lift, length in ((.014, .36), (.185, .285)):
        base = [(-.47, -.213, .24), (-.594, -.11, .272+lift), (-.468-length, .11, .247+lift)]
        lower = [(x, y, z-.05) for x, y, z in base]
        upper = [(x, y, z+.05) for x, y, z in base]
        join(lower, upper, 0xE31B36, False)
        join(upper, lower, 0xFF4840, False)
    with part("scout-crest", (0, -.069, .77)):
        drum((0, 0, .756), .351, .275, .077, 0x663020, 24)
        beam((-.113, -.183, .834), (.113, -.183, .834), .031, BRASS)
        for side in SIDES:
            center = (.145*side, -.162, .817)
            yaw, tilt = side*.404, .995
            for height, width, tint in ((0, .153, 0x643126), (.035, .145, GOLD),
                                        (.059, .118, 0x184157), (.069, .097, 0x1399A9)):
                x, y, z = polar(height*cos(tilt), yaw, height*sin(tilt))
                drum((center[0]+x, center[1]+y, center[2]+z), width, width, .042, tint, 14, (pi/2-tilt, 0, yaw))
            ball((center[0]+.014*side-.026, -.199, .909), (.034, .033, .014), SHINE, 7, 4)


def feather(side, lift, reach, origin, tint):
    # Tapered upper wings, with contrasting facets along the central fold.
    for i in range(7):
        t = i/6
        x, y, z = side*(.283 + t*reach), .032+.196*t, origin + lift*t + .037*sin(pi*t)
        w = .003 + .102*sin(pi*t)**.78
        d = .41*w
        ring = [(x-side*w*lift, y+d, z+w*reach),
                (x, y-d, z),
                (x+side*w*lift, y-d*.2, z-w*reach),
                (x, y+d*1.5, z)]
        if side < 0:
            ring.reverse()
        if i:
            join(previous, ring, tint)
        previous = ring


def wing():
    jelly("wing", (0x5741C4, 0x7968E8, 0x9F9CFF, 0xB6CAFF, 0xF070AF))
    with part("wing-crest", (0, .04, .609)):
        for side in SIDES:
            for n, color in enumerate((0x68C9F4, 0x9AEEFF, 0xD8F4FF, 0xFFFDE9)):
                feather(side, .131+.103*n, .486-.047*n, .44+.064*n, color)
            oval((.409*side, -.024, .646), .086, .128, .062, .34*side, .69, 0x67BEED)
            beam((.079*side, .01, .814), (.135*side, .04, 1.027), .018, 0x443098)
            beam((.135*side, .04, 1.027), (.212*side, .089, 1.121), .014, 0x443098)
            ball((side*.218, .099, 1.129), (.059, .057, .062), 0xFFB53C)
            ball((side*.21, .069, 1.159), (.029, .03, .03), 0xFFF2A6, 6, 3)
        oval((0, -.195, .84), .056, .076, .033, 0, 1.041, SUN)


def monarch():
    jelly("monarch", (0x9A125C, 0xCF286F, 0xF34B8C, 0xFF84AC, 0xFFAD84))
    # Silk mantle and golden edge. Leave a gap at the front for the clasp.
    last = []
    for h, r, tint in ((.044, .585, BRASS), (.074, .607, GOLD), (.101, .612, 0xFFCC45),
                       (.213, .552, 0xB21644), (.354, .51, 0xD91746)):
        ring = []
        for j in range(25):
            a = .61 + (tau-1.22)*j/24
            radius = r+.043*cos(a*10)*(1-h*2)
            ring.append(polar(radius, a, h+.078*sin(a*.5)))
        if last:
            join(last, ring, tint, False)
            join(ring, last, 0x73123D, False)
        last = ring
    for i in range(16):
        a = tau*i/16
        pos = polar(.489, a, .293+.114*sin(a*.5))
        ball(pos, (.111, .111, .096), 0xFFF0CF, 7, 4)
        if i % 2:
            ball(polar(.582, a, pos[2]-.016), (.023, .023, .034), INK, 5, 3)
    oval((0, -.576, .293), .112, .114, .048, 0, .45, GOLD)
    oval((0, -.613, .309), .071, .081, .04, 0, .45, TEAL, 6)
    ball((-.018, -.637, .342), (.026, .023, .028), AQUA, 6, 3)

    with part("monarch-crest", (0, 0, .82)):
        # Velvet inner cap and six tapered crown points.
        drum((0, 0, .873), .25, .293, .126, GOLD, 18)
        drum((0, 0, .839), .274, .275, .043, BRASS, 18)
        drum((0, 0, .942), .307, .306, .039, SUN, 18)
        ball((0, 0, .962), (.249, .249, .144), 0xBF1451, 12, 6)
        for j in range(6):
            a = tau*j/6
            tip = 1.192 if j % 2 == 0 else 1.142
            v = [polar(.307, a-pi/6, .942), polar(.307, a+pi/6, .942),
                 polar(.359, a, tip), polar(.338, a, .971), polar(.25, a, .952)]
            mesh(v, [(0, 3, 2), (3, 1, 2), (1, 4, 2), (4, 0, 2), (4, 1, 3, 0)], GOLD)
            ball(v[2], (.036, .036, .036), SUN, 7, 4)
            oval(polar(.335, a, 1.005), .039, .056, .019, a, -.14, 0x007B97, 6)
