"""Make the repeat tiles for ordinary, including the plain-glass control.

Each mode is (horizontal cycles, vertical cycles, amplitude, phase in turns).
Integer frequencies close the edges, even after a periodic displacement.
Coordinates run from the bottom left, as in the shader. All modes are listed here.
"""
import argparse
from io import BytesIO
from pathlib import Path

import numpy as np
from PIL import Image


N = 1536
V, U = np.mgrid[0:N, 0:N].astype('f') / N

# Wiggle in the lead lines, from the broad bow to a small kink in the solder.
BOW = [(3, 2, .68, .33), (-2, 5, .58, .07), (6, -1, .45, .86), (9, 4, .32, .2),
       (5, -13, .24, .7), (17, 11, .13, .41), (-23, 30, .08, .6), (63, 54, .04, .1)]
SAG = [(1, 5, .71, .58), (4, -3, .54, .15), (7, 1, .47, .51), (3, -11, .26, .43),
       (13, 8, .2, .23), (-16, 19, .12, .39), (27, 39, .09, .8), (-57, 53, .04, .7)]

# Colour in the melt, ripples left by drawing the pane, fine cords and striae.
STAIN = [(5, 8, .8, .35), (13, -2, .57, .6), (6, -17, .44, .1), (19, 11, .31, .9),
         (-15, 31, .23, .22), (51, 12, .19, .25), (61, -45, .12, .72), (93, 64, .06, .31)]
RIPPLE = [(17, 3, .73, .47), (-24, 11, .53, .9), (7, 16, .38, .11), (31, -5, .36, .25),
          (4, 35, .29, .6), (47, 14, .16, .54), (-38, 57, .12, .32), (72, 21, .08, .35)]
CORD = [(53, 5, .68, .25), (72, -19, .54, .4), (43, 12, .44, .03),
        (-95, 7, .32, .9), (131, 31, .29, .7), (206, -15, .19, .5)]
STRIAE = [(213, 79, .62, .34), (309, -43, .55, .38), (227, -173, .5, .47),
          (415, 38, .38, .25), (321, 127, .43, .17), (73, 381, .31, .89)]

# Bubble centres and semi-axes in pane units relative to the rose. The small
# pair in the joint's ruby is visible at the sill, far from the rose centre.
BUBBLES = [(7, -7, 4.16, 5.2), (-6, 12, 1.2, 1.5), (6, -15, .76, .95),
           (-4, -116, 2.4, 3), (-135, 96, 1.6, 2),
           (131, -242, 1.36, 2.25), (134.2, -244.6, .58, .73),
           (207, -248, 1.95, 2.35), (185, -156, 1.4, 2.1)]

# Limestone. Two long folds steer the bedding and a calcite vein. Small
# crossings in the last two bands cut pores into the weathered surface.
FOLD = [(3, 1, .74, .12), (1, 4, .59, .61), (5, -3, .37, .89), (9, 2, .3, .31),
        (-4, 11, .23, .77), (18, 5, .12, .66), (21, -25, .09, .3)]
RISE = [(1, 2, .83, .8), (-3, 3, .49, .5), (6, 1, .39, .13), (4, -8, .26, .71),
        (13, 6, .18, .32), (-21, 17, .1, .2), (33, 4, .08, .81)]
BED = [(1, 5, .72, .17), (4, 9, .52, .3), (-3, 7, .53, .65), (5, 17, .26, .37),
       (-10, 23, .2, .2), (16, 31, .19, .76), (7, 48, .1, .91)]
STRATA = [(7, 31, .67, .11), (13, 49, .46, .08), (-17, 41, .52, .76),
          (26, 85, .4, .37), (9, 69, .26, .21)]
CRUMB = [(15, 3, .82, .19), (-24, 17, .62, .81), (11, 21, .55, .2),
         (33, 39, .48, .75), (41, -13, .46, .41), (57, 9, .39, .43),
         (25, -73, .34, .64), (-56, 88, .28, .04), (115, 63, .24, .32), (81, 193, .17, .6)]
GRIT = [(123, 41, .73, .44), (87, 97, .52, .15), (-111, 65, .51, .4),
        (57, -163, .54, .66), (143, 157, .54, .35), (213, -79, .45, .28),
        (252, 51, .43, .58), (-169, 213, .42, .43), (123, 284, .36, .19),
        (-366, 42, .29, .82), (365, -255, .24, .07), (215, 398, .23, .52)]


def waves(x, y, modes):
    total = np.zeros_like(x)
    for horizontal, vertical, amplitude, turns in modes:
        total += amplitude * np.sin(2 * np.pi * (horizontal*x + vertical*y + turns))
    return total


def channels(*layers):
    return np.clip(np.stack(layers, axis=2), 0, 255).astype('uint8')


def limestone():
    a, b = waves(U, V, FOLD), waves(U, V, RISE)
    x, y = U + .042*a, V + .035*b
    bed = waves(x, y, BED)
    strata = waves(x, y, STRATA)
    calcite = np.exp(-np.abs(bed + .2*strata)*30)
    crumb = waves(U + .012*b, V + .016*a, CRUMB)
    grains = waves(U + .0035*crumb, V + .004*bed, GRIT)
    pores = np.maximum(0, grains + .56*crumb - 1.45)**1.3
    crust = np.maximum(0, crumb + .4*bed - 1.0)
    height = a*2 + .45*bed + .3*crumb - 1.5*crust - pores + .23*grains
    slope = np.roll(height,(1,1),(0,1)) - np.roll(height,(-1,-1),(0,1))
    return channels(128+28*a+20*bed+10*strata+7*grains+22*calcite-25*crust-26*pores,
                    128+24*slope, 128+31*b+13*crumb+24*grains)


def lancet(worked):
    # Both plates use the same compass construction, colours and leading.
    a, b = (waves(U, V, BOW), waves(U, V, SAG)) if worked else (0, 0)
    x = 544*U - 272 + 2.6*a
    y = 544*V - 272 + 2.7*b
    r = np.hypot(x,y)
    t = np.arctan2(y,x)
    white, gold, ochre, ruby, garnet, azure, sea, cobalt, ink, pearl = range(10)
    dye = np.full_like(x, ink, dtype='i')
    wire = np.full_like(x, 100)
    def setglass(d, c, w=2.9):
        # A new piece covers older lines inside its lead boundary.
        inside=d<0
        dye[inside] = np.broadcast_to(c,x.shape)[inside]
        wire[inside]=100
        np.minimum(wire,np.abs(d)-w,out=wire)
    def line(d,w=2.45):
        np.minimum(wire,np.abs(d)-w,out=wire)
    # Quarry field, spandrels, then the rose and a ribbon of cabochons.
    X,Y = np.abs(x), np.abs(y)
    setglass(X+Y-408,sea)
    line(X-Y,3.3)
    line(X+Y-328)
    setglass(np.hypot(X-172,Y-174)-56,ruby)
    setglass(np.hypot(X-172,Y-174)-36,azure)
    setglass(abs(X-172)+abs(Y-174)-22,white,2.1)
    setglass(r-213,ink,4)
    setglass(r-201,white)
    for i in range(16):
        th = i*np.pi/8
        line((x*np.cos(th)-y*np.sin(th))+(r-190)*.42,2.1)
    setglass(r-185,ruby,3.1)
    # Fold eight identical sectors. The outer lobe has a compass arc.
    phi = (t+np.pi/8)%(np.pi/4)-np.pi/8
    h,k = r*np.cos(phi),r*np.abs(np.sin(phi))
    line(r*np.sin(np.pi/8-abs(phi)))
    setglass(np.hypot(h-144,k)-23,ochre,2)
    lobes = np.hypot(h-111,k)-63
    setglass(lobes, gold,3.5)
    setglass(lobes+11, cobalt,2.5)
    line(np.maximum(abs(k-.40*h),100-h),2.1)
    setglass(np.maximum(78-h,np.hypot(h-112,k+16)-47),azure,2.3)
    setglass(np.hypot(h-126,k)-11,pearl,1.75)
    setglass(r-91,ink)
    setglass(np.hypot(h-53,k)-29,white)
    setglass(np.hypot(h-53,k)-19,ochre,1.7)
    setglass(r-43,gold)
    setglass(r-34,garnet)
    setglass(r-24,ruby,1.9)
    # Border
    D = np.maximum(X,Y)
    z = np.where(X>Y,y,x)
    q = (z+34)%68-34
    setglass(215-D,white,3.8)
    setglass(229-D,ink,2.6)
    line(np.maximum(np.abs(np.abs(q)-34),236-D))
    setglass(abs(q)*.64+abs(D-246)-15,ruby,2.4)
    setglass(263-D,ochre)
    line(np.maximum(abs(X-Y),221-D),2.8)
    line(272-D,5)
    palette = np.array([[255,239,187],[255,190,61],[241,123,19],
        [242,16,24],[138,10,46],[14,128,249],[28,106,120],
        [29,45,198],[33,30,82],[152,224,245]],dtype='f')
    if worked:
        stain = waves(U, V, STAIN)
        ripple = waves(U + .012*b, V + .017*a, RIPPLE)
        cord = waves(U + .016*b + .002*stain, V + .013*a, CORD)
        fine = waves(U + .002*ripple, V + .003*stain, STRIAE)
    else:
        stain = ripple = cord = fine = 0
    f = .99 + .108*stain + .103*ripple + .071*cord + .09*a + .021*fine
    f -= .22*np.exp(-np.maximum(wire,0)*.22)
    if worked:
        for cx, cy, rx, ry in BUBBLES:
            dx, dy = (x-cx)/rx, (y-cy)/ry
            d = (np.hypot(dx, dy)-1)*ry
            # A dark lower rim, a bright crescent on the opposite edge.
            light = np.clip((dy-dx)*.7, -1, 1)
            f -= (.39 - .19*light)*np.exp(-d**2*2)
            f += (.29 + .27*light)*np.exp(-(d+.72)**2*4)
    lead = 22+5*stain+4*ripple+3*cord
    lead = lead + np.clip(np.roll(wire,2,axis=0)-wire,0,1)*21
    lead -= 13*np.exp(-np.abs(wire)*2)
    out=[]
    for j in range(3):
        c=palette[dye,j]*f+(j-1)*7*stain
        out.append(np.where(wire<0,lead+j*2,c))
    return channels(*out)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--output', type=Path, default=Path('site/maps'))
    cli.add_argument('--check', action='store_true', help='compare bytes without changing any tiles')
    args = cli.parse_args()
    if not args.check:
        args.output.mkdir(exist_ok=True, parents=True)
    for name, make in [('rose', lambda: lancet(True)), ('plain', lambda: lancet(False)),
                       ('lime', limestone)]:
        target = args.output / (name + '.jpg')
        buf = BytesIO()
        Image.fromarray(make()).save(buf, format='JPEG', quality=91, subsampling=0)
        if args.check:
            if target.read_bytes() != buf.getvalue():
                raise SystemExit(f'{target} differs from this bake')
        else:
            target.write_bytes(buf.getvalue())
        print(target, len(buf.getvalue()), 'bytes')


if __name__ == '__main__':
    main()
