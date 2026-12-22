"""Coastal landmarks for the fort, in Blender's Z-up coordinates."""
from math import cos, pi, sin

from kit import ball, beam, box, drum, mesh, part

OAK, HONEY, DARK = 0x92502D, 0xDC9548, 0x50312A
LINEN, PEARL, CRIMSON = 0xFFE4AC, 0xFFFADE, 0xC5372C
GOLD, TEAL, DEEP = 0xFFB932, 0x158078, 0x104A52


def _window(angle, height, radius, door=False):
    """Arrange the shutters tangentially, with the sill just outside the plaster."""
    def piece(x, y, z, w, d, h, paint):
        pos = (x*cos(angle) + (radius+y)*sin(angle),
               x*sin(angle) - (radius+y)*cos(angle), z+height)
        box(pos, (w, d, h), paint, rot=(0, 0, angle))

    if door:
        piece(0, .01, .30, .42, .06, .60, DARK)
        for i in range(5):
            piece((i-2)*.067, .05, .27, .061, .04, .54, HONEY if i%2 else OAK)
        for z in (.14, .40):
            piece(0, .077, z, .34, .025, .033, DARK)
        piece(.116, .10, .26, .038, .035, .045, GOLD)
        piece(0, .09, .02, .44, .22, .066, 0xB5895E)
        piece(0, .04, .62, .49, .16, .057, OAK)
    else:
        piece(0, 0, 0, .25, .063, .34, DARK)
        piece(0, .034, 0, .19, .02, .281, 0xFFBE55)
        piece(0, .048, 0, .022, .015, .30, DARK)
        piece(0, .048, .047, .20, .015, .024, DARK)
        for side in (-1, 1):
            piece(side*.19, -.025, 0, .105, .04, .31, TEAL)
            for z in (-.095, .095):
                piece(side*.19, .003, z, .105, .021, .025, DEEP)
        piece(0, .044, -.18, .35, .14, .04, OAK)


def mill():
    """A whitewashed grain mill. Only the balanced rotor moves at runtime."""
    drum((0, 0, .92), .622, .463, 1.84, 0xFFE4B4, sides=16)
    drum((0, 0, .09), .654, .638, .18, 0xAB805A, sides=16)
    for i in range(18):
        a = i*pi/9
        box((.63*sin(a), -.63*cos(a), .112), (.201, .068, .163),
            (0xD39C6C, 0xCF9160, 0xEAB67C)[i%3], rot=(0, 0, a))
    for z, r in ((.80, .586), (1.75, .52)):
        drum((0, 0, z), r, r, .066, OAK, sides=16)
        drum((0, 0, z+.044), r+.006, r+.006, .022, HONEY, sides=16)
    _window(0, 0, .611, door=True)
    for a in (pi/2, -pi/2, pi):
        _window(a, .48, .58)
    for a in (pi/4, -pi/4, 3*pi/4, -3*pi/4):
        _window(a, 1.22, .526)
    # Staggered roof courses with contrasting eave shadows and a brass cap.
    for i, r in enumerate((.711, .567, .427, .288, .151)):
        z = 1.825 + i*.126
        drum((0, 0, z), r, r, .045, DEEP, sides=16)
        drum((0, 0, z+.084), r, max(.016, r-.186), .155,
             (TEAL, 0x329E8B, 0x278F85, TEAL, 0x35A594)[i], sides=16)
    drum((0, 0, 2.48), .079, .037, .135, HONEY, sides=8)
    ball((0, 0, 2.56), (.074, .074, .074), GOLD, sides=6, rings=3)
    beam((0, -.40, 1.44), (0, -.795, 1.44), .102, DARK)
    # Canvas lies behind the lattice. All four blades share a horizontal axle.
    with part("sails", (0, -.79, 1.44)):
        for i in range(4):
            a = pi/5 + i*pi/2
            def strip(r, cross, depth, length, width, thickness, paint):
                pos = (r*cos(a) - cross*sin(a), -.79-depth, 1.44+r*sin(a)+cross*cos(a))
                box(pos, (length, thickness, width), paint, rot=(0, -a, 0))

            strip(.579, 0, 0, 1.158, .062, .071, DARK)
            strip(.768, .136, -.005, .783, .253, .026, PEARL)
            strip(.764, .263, .023, .808, .031, .042, OAK)
            strip(.769, .126, .024, .78, .024, .034, HONEY)
            for n in range(6):
                strip(.379 + .155*n, .133, .04, .03, .304, .033, OAK)
            strip(1.075, .135, .018, .12, .226, .016, CRIMSON)
        for y, r, paint in ((-.817, .16, HONEY), (-.88, .121, DARK), (-.934, .074, GOLD)):
            drum((0, y, 1.44), r, r, .068, paint, sides=10, rot=(pi/2, 0, 0))

    # Pegged laundry on the sunny side, tucked behind the spinning sails.
    for y in (-.42, .47):
        beam((.749, y, 0), (.749, y, .88), .023, OAK, sides=5)
        beam((.749, y, .854), (.749, .025, .783), .009, DARK, sides=4)
    for i, color in enumerate((CRIMSON, PEARL, 0x58B4BF, LINEN)):
        y = -.294+i*.211
        h = .788 + abs(y-.025)*.157
        box((.749, y, h-.114), (.022, .171, .242), color)
        box((.749, y, h-.20), (.026, .171, .024), TEAL if i%2 else PEARL)
    for side in (-1, 1):
        for j in range(3):
            x, y = side*(.32+.133*j), -.516+j*.078
            ball((x, y, .122), (.146, .11, .127), 0x588733, sides=5, rings=3)
            for k in range(2):
                ball((x+.045*k, y-.051*k, .238-.046*k), (.055, .05, .046),
                     (CRIMSON, GOLD, PEARL)[(j+k)%3], sides=5, rings=3)


def _sail(bottom, top, tint):
    """Cut six horizontal panels, bellied to the leeward side of the mast."""
    def sample(u, v):
        low = bottom[0]*(1-u) + bottom[1]*u
        high = top[0]*(1-u) + top[1]*u
        return (low*(1-v)+high*v, -.047 - .155*sin(pi*u)*(1-.4*v),
                bottom[2]*(1-v) + top[2]*v + .084*u)
    for j in range(6):
        vs = [sample(i/6, v/6) for v in (j, j+1) for i in range(7)]
        faces = [(i, i+1, i+8, i+7) for i in range(6)]
        # Both sides of the cloth must remain visible while orbiting the island.
        mesh(vs, faces, tint[j])
        mesh(vs, [f[::-1] for f in faces], tint[j])
    for u in (0, 1):
        beam(sample(u, 0), sample(u, 1), .014, HONEY, sides=5)


def boat():
    """A broad-beamed cutter with painted strakes, a gaff sail and a jib."""
    stations = [(-1.21, .296), (-.925, .464), (-.35, .528), (.26, .495), (.87, .297), (1.31, .025)]
    outline = [(x, -w) for x, w in stations] + [(x, w) for x, w in reversed(stations)]
    last = []
    n = len(outline)
    for z, width, color in ((-.235, .39, DARK), (.047, .89, TEAL), (.13, .966, LINEN),
                            (.286, 1, 0x12565F), (.324, 1.029, GOLD), (.378, 1.032, OAK)):
        ring = [(x, y*width, z + .097*(x/1.31)**4) for x, y in outline]
        if last:
            mesh(last + ring, [(i, (i+1)%n, n+(i+1)%n, n+i) for i in range(n)], color)
        last = ring
    # The deck sweeps upward at both ends, so plank each station separately.
    mesh(last, [(i, i+1, n-i-2, n-i-1) for i in range(len(stations)-1)], HONEY)
    for i, a in enumerate(last):
        beam(a, last[(i+1)%n], .032, DARK, sides=5)
    for x in (-.74, -.61, -.48, -.35, -.22, -.09, .04, .17, .30, .43, .56):
        beam((x, -.388, .391), (x, .388, .391), .009, OAK, sides=4)
    for x in (-.759, .448):
        box((x, 0, .442), (.148, .89, .058), OAK)
    beam((.18, 0, .36), (.18, 0, 2.492), .049, OAK)
    beam((-1.084, -.044, .635), (.244, -.044, .73), .035, OAK)
    beam((-.61, -.044, 2.055), (.218, -.044, 2.16), .031, OAK)
    _sail((-1.035, .125, .676), (-.593, .125, 2.053), (PEARL, CRIMSON, LINEN, CRIMSON, PEARL, CRIMSON))
    _sail((.285, 1.18, .62), (.285, .322, 1.93), (CRIMSON, LINEN, PEARL, LINEN, PEARL, LINEN))
    for anchor in ((1.296, 0, .47), (-1.16, .28, .445), (.11, .51, .38), (.11, -.51, .38), (-.61, -.044, 2.055)):
        beam((.18, 0, 2.337), anchor, .011, DARK, sides=5)
    ball((.18, 0, 2.49), (.063, .063, .063), GOLD, sides=6, rings=3)
    flag = [(.18, 0, 2.47), (-.29, -.085, 2.387), (.18, 0, 2.294)]
    mesh(flag, [(0, 1, 2)], CRIMSON)
    mesh(flag, [(2, 1, 0)], CRIMSON)
    # Rudder, tiller and the little brass gudgeons on the transom.
    box((-1.259, 0, .162), (.115, .059, .616), TEAL, rot=(0, .105, 0))
    for z in (.125, .36):
        box((-1.24, 0, z), (.1, .133, .041), GOLD)
    beam((-1.24, 0, .446), (-.686, 0, .57), .032, OAK, sides=6)
    for x, y in ((-1.016, .156), (-.994, -.157), (.712, .056)):
        drum((x, y, .559), .134, .134, .306, OAK, sides=10)
        for z in (.468, .642):
            drum((x, y, z), .142, .142, .028, DARK, sides=10)
        drum((x, y, .714), .117, .117, .018, HONEY, sides=10)
