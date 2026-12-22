"""The Lantern Keep. Local front points down the Y axis, Z is up."""
from math import cos, sin, pi, tau
from kit import ball, beam, box, drum, mesh

GOLD, BRASS = 0xFFD365, 0xBD7325
SHADE, LIGHT, MORTAR = 0xCC8850, 0xFFE3A0, 0xA76240
BLOCK = (0xFAC785, 0xEDB473, 0xFAD493, 0xEBA766, 0xF5BD78)
TILE = (0x148889, 0x187477, 0x147C83, 0x239994, 0x197D7A)
EAVE, DARK, FIRE = 0x154959, 0x302036, 0xFFCD50
RED, FOLD = 0xEE352A, 0xBE1F35


def radial(x, y, z, r, a):
    return x + r * sin(a), y - r * cos(a), z


def spire(x, y, z, r, height, rows):
    """Flared eaves, offset courses of scalloped tiles and a gilt finial."""
    drum((x, y, z), r * .82, r, .105, EAVE, 16)
    drum((x, y, z - .052), r * .85, r * .85, .032, GOLD, 16)
    drum((x, y, z + height * .5), r * .95, .018, height, EAVE, 16)
    for j in range(rows):
        n = 16 if j < rows - 2 else 10
        z0 = z + height * j / rows
        z1 = z + height * (j + 1) / rows
        width = r * (1 - .95 * j / rows)
        tip = r * (1 - .95 * (j + 1) / rows) * .96
        for i in range(n):
            a = tau * (i + .5 * (j % 2)) / n
            b = pi / n
            verts = [radial(x, y, z0, width, a-b),
                     radial(x, y, z0-.032, width, a),
                     radial(x, y, z0, width, a+b),
                     radial(x, y, z1, tip, a+b),
                     radial(x, y, z1, tip, a-b)]
            mesh(verts, [(0, 1, 4), (1, 3, 4), (1, 2, 3)], TILE[(3*i+j) % len(TILE)])
            mesh([*verts[:3], radial(x, y, z0+.016, width*.86, a)],
                 [(1, 0, 3), (2, 1, 3)], EAVE)
    drum((x, y, z + height), .082, .051, .106, BRASS, 8)
    ball((x, y, z + height + .056), (.069, .069, .076), GOLD)


def turret(x, y, r, h, roof, large=False):
    # The flared stone piers stand proud of the curtain walls.
    count = 12
    drum((x, y, h/2), r, .97*r, h, SHADE, count)
    drum((x, y, .12), 1.12*r, 1.05*r, .24, MORTAR)
    drum((x, y, .225), 1.09*r, 1.02*r, .085, LIGHT)
    courses = 8 if large else 6
    step = (h-.27) / courses
    for j in range(courses):
        for i in range(count):
            a = tau * (i + .5 * (j % 2)) / count
            z = .265 + (j+.5)*step
            point = radial(x, y, z, .936*r, a)
            if z < 1.2 and abs(point[0]) < 1.03 and abs(point[1]) < .8:
                continue
            box(point, (.492*r, .105*r, step-.013),
                BLOCK[(3*i + 2*j) % len(BLOCK)], (0, 0, a))
    # Dark window reveal with a raised sill and arched cap.
    for j in range(8 if large else 6):
        a = tau * j / (8 if large else 6)
        z = h - (.49 if large else .39)
        px, py, _ = radial(x, y, z, r, a)
        if z < 1.33 and abs(px) < 1.03 and abs(py) < .8:
            continue
        w = .24 if large else .15
        for depth, width, height, paint in [
            (0, 1.25*w, .36, MORTAR), (.022, w, .33, DARK), (.042, w*.52, .247, FIRE),
        ]:
            box(radial(x, y, z, r + depth, a), (width, .039, height), paint, (0, 0, a))
            if paint == DARK:
                drum(radial(x, y, z + height/2, r + depth, a), width/2, width/2, .04,
                     paint, 8, (pi/2, 0, a))
        box(radial(x, y, z-.176, r+.018, a), (w*1.51, .146, .066), LIGHT, (0, 0, a))
    drum((x, y, h-.085), r, r*1.128, .124, MORTAR)
    drum((x, y, h-.026), r*1.13, r*1.13, .07, LIGHT)
    spire(x, y, h+.03, r*1.28, roof, 6 if large else 4)


def doorway():
    # Arched wooden door with halved boards, straps and a pulled-out keystone.
    for i in range(-4, 4):
        x = (i+.5) * .11
        h = .61 + (.441**2 - x*x)**.5
        box((x, -.846, h/2), (.111, .119, h), 0x8B4022 if i % 2 else 0x68301F)
    for side in (-1, 1):
        for j in range(3):
            box((side*.521, -.852, .103+j*.204), (.165, .25, .197), LIGHT if j % 2 else 0xF6C487)
        for z in (.19, .561):
            box((side*.225, -.93, z), (.422, .047, .073), DARK)
            for x in (.094, .365):
                drum((side*x, -.966, z), .027, .027, .041, GOLD, 6, (pi/2, 0, 0))
        drum((side*.081, -.948, .391), .046, .046, .063, BRASS, 8, (pi/2, 0, 0))
    for i in range(9):
        a, b = pi * i / 9 + .005, pi * (i+1) / 9 - .005
        r = .673 if i == 4 else .609
        contour = [(.435, a), (r, a), (r, b), (.435, b)]
        pts = [(rad*cos(t), y, .61+rad*sin(t)) for y in (-.993, -.774) for rad, t in contour]
        mesh(pts, [(0,1,2,3), (4,7,6,5), (0,4,5,1), (1,5,6,2), (2,6,7,3), (3,7,4,0)],
             GOLD if i == 4 else LIGHT if i % 2 else 0xF3BF7D)
    for i in range(3):
        box((0, -1.029-i*.084, .067-i*.023), (1.12+.06*i, .159, .06), BLOCK[i])


def banner():
    beam((0, .29, 3.47), (0, .29, 4.084), .026, BRASS)
    ball((0, .29, 4.086), (.057, .057, .057), GOLD)
    # Rippling cloth with a forked fly, tipped toward the viewing angle.
    for i in range(9):
        points = []
        for j in (i, i+1):
            t = j/9
            y = .29 + .095*sin(t*tau)
            z = 3.847 + .052*sin(t*tau-.4) - .041*t
            points.extend([(.98*t+.142*abs(s)*t**4, y+.072*s, z+s*(.195-.058*t))
                           for s in (-1, 0, 1)])
        for k in (0, 1):
            paint = RED if (i+k) % 6 < 4 else FOLD
            face = (k, k+3, k+4, k+1)
            mesh(points, [face], paint)
            mesh(points, [face[::-1]], paint)


def build():
    box((0, .02, .602), (2.14, 1.68, 1.204), MORTAR)
    for j in range(5):
        for i in range(8):
            box(((i-3.5)*.252, -.818, .13+.232*j), (.243, .055, .219), BLOCK[(2*i+j) % 5])
    box((0, 0, 1.204), (2.268, 1.79, .121), LIGHT)
    for i in range(5):
        box(((i-2)*.349, -.784, 1.352), (.214, .223, .219), BLOCK[i])
    for side in (-1, 1):
        for i in range(4):
            box((1.049*side, (i-1.5)*.356, 1.349), (.228, .196, .205), BLOCK[i])
        for z in (.228, .813):
            box((1.072*side, 0, z), (.102, 1.312, .078), SHADE)
        # Swallowtail colours on the curtain walls.
        x = 1.139 * side
        verts = [(x, -.181, 1.211), (x, .181, 1.211), (x, .181, .58),
                 (x, 0, .444), (x, -.181, .58)]
        mesh(verts, [tuple(range(5)) if side < 0 else tuple(reversed(range(5)))], RED)
        box((x, 0, 1.152), (.052, .465, .061), GOLD)
        box((x+.012*side, 0, .846), (.032, .147, .147), GOLD, (pi/4, 0, 0))
        turret(1.03*side, -.587, .459, 1.665, .912)
        turret(.94*side, .683, .348, 1.425, .74)
    doorway()
    turret(0, .29, .678, 2.395, 1.105, large=True)
    banner()
