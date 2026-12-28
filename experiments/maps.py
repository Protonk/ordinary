"""Bake two tileable material swatches from scratch. Run from repo root."""
import numpy as np
from PIL import Image

rng = np.random.default_rng(712)
N = 1536
v, u = np.mgrid[0:N, 0:N].astype('f') / N

def noise(x, y, n):
    field = rng.standard_normal((n,n), dtype='f')
    x, y = x*n, y*n
    i, j = np.floor(x).astype('i'), np.floor(y).astype('i')
    a,b = x-i.astype('f'), y-j.astype('f')
    a *= a*(3-2*a)
    b *= b*(3-2*b)
    def row(k):
        return (1-a)*field[k%n,i%n]+a*field[k%n,(i+1)%n]
    return row(j)*(1-b)+row(j+1)*b

def grain(x,y,n,rates):
    return sum(w*noise(x,y,n*2**k) for k,w in enumerate(rates))

def save(name,*channels):
    Image.fromarray(np.clip(np.stack(channels,axis=2),0,255).astype('uint8')).save(
        'site/maps/'+name+'.jpg',quality=91,subsampling=0)

def limestone():
    a = grain(u,v,4,[1,.5,.3,.2,.1,.06,.04])
    b = grain(u,v,3,[1,.6,.35,.2,.1,.06,.04])
    x,y = u+.086*a,v+.06*b
    bed = grain(x,y,6,[1,.58,.34,.21,.13,.08,.05])
    strata = noise(x,2*y,33)
    calcite = np.exp(-np.abs(bed+.2*strata)*30)
    grains = grain(u,v,120,[1,.85,.6,.45])
    crumb = grain(u,v,17,[1,.78,.6,.52,.44,.4])
    pores = np.maximum(0,grains+.56*crumb-1.45)**1.3
    crust = np.maximum(0,crumb+.4*bed-1.0)
    height = a*2 + .45*bed + .3*crumb - 1.5*crust - pores + .23*grains
    slope = np.roll(height,(1,1),(0,1))-np.roll(height,(-1,-1),(0,1))
    save('lime',128+28*a+20*bed+10*strata+7*grains+22*calcite-25*crust-26*pores,
         128+24*slope,128+31*b+13*crumb+24*grains)

def lancet():
    # A single repeat, viewed from inside, with the bottom at texture v = 0.
    a = grain(u,v,5,[1,.5,.23,.12,.06,.03])
    b = grain(u,v,7,[1,.5,.22,.12,.06,.03])
    x = 544*u - 272 + 2.6*a
    y = 544*v - 272 + 2.7*b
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
    # Drawn streaks and cords within the pot metal.
    stain = grain(u,v,14,[1,.55,.35,.22,.15,.08])
    ripple = grain(u+.032*b,v+.05*a,21,[1,.48,.22,.12])
    cord = noise(3*u+.042*b,v+.058*a,55)
    f = .99+.108*stain+.103*ripple+.083*cord+.09*a
    f -= .22*np.exp(-np.maximum(wire,0)*.22)
    f += .021*rng.normal(size=x.shape)
    # Seeds in the glass, including an oval in the middle ruby.
    for cx,cy,size in [(7,-7,5.2),(-6,12,1.5),(6,-15,.95),(-4,-116,3),(-135,96,2)]:
        d = np.hypot((x-cx)*1.25,y-cy)-size
        f -= .56*np.exp(-d**2*2)
        f += .4*np.exp(-(d+.95)**2*3)
    lead = 22+5*stain+4*ripple+3*cord
    lead += np.clip(np.roll(wire,2,axis=0)-wire,0,1)*21
    lead -= 13*np.exp(-np.abs(wire)*2)
    out=[]
    for j in range(3):
        c=palette[dye,j]*f+(j-1)*7*stain
        out.append(np.where(wire<0,lead+j*2,c))
    save('rose',*out)

lancet()
limestone()
