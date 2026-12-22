"""Small Blender modelling kit. One vertex-painted mesh per moving part.

Use metres, Z up, -Y towards the player and sRGB hex colours. Positions
inside a part are relative to the asset origin, not the part's pivot.
"""
from contextlib import contextmanager
from math import cos, sin, pi, tau
import bpy
from mathutils import Euler, Vector


class _Batch:
    def __init__(self, pivot):
        self.pivot = Vector(pivot)
        self.points = []
        self.faces = []
        self.rgba = []

    def write(self, name, parent, material):
        if not self.faces:
            raise ValueError(f"Empty model part {name}")
        data = bpy.data.meshes.new(name)
        data.from_pydata(self.points, [], self.faces)
        if data.validate(verbose=True):
            raise ValueError(f"Invalid topology in {name}")
        paint = data.color_attributes.new(name="Paint", type='BYTE_COLOR', domain='POINT')
        paint.data.foreach_set('color_srgb', self.rgba)
        data.materials.append(material)
        data.update()
        obj = bpy.data.objects.new(name, data)
        bpy.context.collection.objects.link(obj)
        obj.parent = parent
        obj.location = self.pivot


@contextmanager
def part(name, pivot):
    global _active
    previous = _active
    _active = _parts.setdefault(name, _Batch(pivot))
    if (_active.pivot - Vector(pivot)).length > 1e-6:
        raise ValueError(f"Conflicting pivots for {name}")
    try:
        yield
    finally:
        _active = previous


def model(name, recipe, material, origin):
    global _parts, _active
    _parts = {name + "-body": _Batch((0, 0, 0))}
    _active = next(iter(_parts.values()))
    root = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(root)
    root.location = origin
    root.empty_display_size = .18
    recipe()
    for key, batch in _parts.items():
        batch.write(key, root, material)
    return root


def mesh(verts, faces, color):
    offset = len(_active.points)
    rgba = [(color >> shift & 255) / 255 for shift in (16, 8, 0)] + [1.]
    for vert in verts:
        _active.points.append(Vector(vert) - _active.pivot)
        _active.rgba.extend(rgba)
    _active.faces.extend(tuple(offset + i for i in face) for face in faces)


def _place(verts, faces, pos, rot, color):
    center = Vector(pos)
    transform = Euler(rot).to_matrix() if isinstance(rot, (tuple, list)) else rot
    mesh([center + transform @ Vector(v) for v in verts], faces, color)


def box(pos, size, color, rot=(0, 0, 0), bevel=0):
    # A single chamfer around each edge with triangular corner caps.
    half = [a / 2 for a in size]
    b = min(bevel, min(half) * .96)
    corners = [(i, j, k) for k in (-1, 1) for j in (-1, 1) for i in (-1, 1)]
    quads = [(0, 4, 6, 2), (1, 3, 7, 5), (0, 1, 5, 4),
             (2, 6, 7, 3), (0, 2, 3, 1), (4, 5, 7, 6)]
    if not b:
        verts = [[a * h for a, h in zip(p, half)] for p in corners]
        return _place(verts, quads, pos, rot, color)
    verts, faces, edges = [], [], {}
    for p in corners:
        for axis in range(3):
            verts.append([a * (half[i] - (b if i != axis else 0)) for i, a in enumerate(p)])
    for i, q in enumerate(quads):
        offset = i // 2
        faces.append([3 * k + offset for k in q])
        for a, c in zip(q, q[1:] + q[:1]):
            if (c, a) in edges:
                other = edges[(c, a)]
                faces.append([3*c+offset, 3*a+offset, 3*a+other, 3*c+other])
            edges[(a, c)] = offset
    for i, (a, b, c) in enumerate(corners):
        tri = [3*i, 3*i+1, 3*i+2]
        faces.append(tri if a*b*c > 0 else tri[::-1])
    _place(verts, faces, pos, rot, color)


def _lathe(pos, radii, color, sides, rot):
    verts, faces, last = [], [], []
    for rx, ry, z in radii:
        n = len(verts)
        if abs(rx) < 1e-8:
            verts.append((0, 0, z))
            row = [n] * sides
        else:
            for i in range(sides):
                a = tau * i / sides
                verts.append((rx * cos(a), ry * sin(a), z))
            row = list(range(n, n + sides))
        if last:
            for i in range(sides):
                face = tuple(dict.fromkeys((last[i-1], last[i], row[i], row[i-1])))
                if len(face) > 2:
                    faces.append(face)
        elif len(set(row)) > 2:
            faces.append(row[::-1])
        last = row
    if len(set(last)) > 2:
        faces.append(last)
    _place(verts, faces, pos, rot, color)


def drum(pos, radius, top_radius, height, color, sides=12, rot=(0, 0, 0)):
    _lathe(pos, [(radius, radius, -height/2), (top_radius, top_radius, height/2)], color, sides, rot)


def ball(pos, radii, color, sides=8, rings=5):
    x, y, z = radii
    angles = (pi * (i / rings - .5) for i in range(rings + 1))
    _lathe(pos, [(x*cos(a), y*cos(a), z*sin(a)) for a in angles], color, sides, (0, 0, 0))


def beam(a, b, radius, color, sides=8):
    delta = Vector(b) - Vector(a)
    if delta.length > 1e-6:
        drum((Vector(a) + Vector(b)) / 2, radius, radius, delta.length, color, sides,
             delta.to_track_quat('Z', 'Y').to_matrix())
