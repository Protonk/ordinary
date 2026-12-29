#version 300 es
precision highp float;
uniform vec2 size;
uniform vec3 sun;
uniform float strain, joint, relief;
#ifdef RUBY
uniform float bend;
#endif
uniform sampler2D rose, lime;
uniform vec4 camera;       // corner on screen, stone units per pixel, rise
uniform vec3 projection;   // displacement along the sill, perspective tilt
uniform vec4 stone;        // width, sill height, depth, projected drop
out vec4 color;

float sq(float x) {return x*x;}
vec3 rock(vec2 p) {return relief*(textureLod(lime,p/664.,0.).rgb-.5);}

#ifdef LEAD
uniform float bow;
// The two soldered ends stay put. Displacements are in undilated pane units.
float turn(float y) {
  float h = abs(y)/18.;
  return bow*sq(max(0.,1.-h*h*h));
}
#endif
vec2 pane(vec2 p) {
#ifdef LEAD
  // Inverse map for both the direct view and every ray reaching the sill.
  // Ease into the adjoining glass. The horizontal derivative stays positive.
  float scale = 1. + .088*strain;
  vec2 r = (p-vec2(272.,458.))/scale - vec2(136.,-246.);
  p.x += scale*turn(r.y)*(1.-smoothstep(18.,46.,abs(r.x)));
#endif
  return .5 + (p-vec2(272.,458.))/(544.*(1.+.088*strain));
}
vec3 glass(vec2 uv, float lod) {
  return textureLod(rose,uv,lod).rgb;
}

// The window and the sill share a fixed rebate. Only the pattern behind
// it dilates. A narrow lead fillet catches light at its inner edge.
vec3 windowLight(vec2 p, float rim) {
  vec2 uv = pane(p);
  vec3 c = glass(uv,.2);
  vec3 haze = glass(uv,5.8);
  float grit = rock(p*2.).g;
  float edge = rim+.52*grit;
  // Preserve the original opening, including the worn inner edge.
  vec3 frame=rock(vec2(p.x,666.-.4*p.x-p.y));
  float weather=2.2*frame.r+2.1*frame.g;
  float trim=smoothstep(18.,23.,min(stone.x-p.x-weather,p.y-stone.y+weather));
  vec3 metal = vec3(.014,.013,.017)*(.77+grit+.3*rock(p*.6).b);
  metal += vec3(.045,.043,.041)*exp(-sq((edge-8.7)/1.25));
  metal += vec3(.011,.01,.01)*exp(-sq((edge-1.)/.83));
  metal *= .54+.46*smoothstep(1.,4.,edge);
  return mix(metal, .004 + c*c*2.4*(.88+.12*sun.z), trim)
    + .22*haze*haze*smoothstep(6.,23.,edge);
}

// Trace the light back to the pane. The width of the penumbra increases
// with travel. Broken stone scatters the light and displaces the edges.
vec3 beam(vec2 s, vec3 grain) {
  float height = s.y/sun.y;
  vec2 p = vec2(s.x-height*sun.x,stone.y+height);
#ifdef RUBY
  // Bend only the beam through the ruby with two bubbles.
  // Trace back along u. Its derivative gives the change in ray density.
  float density = 1.;
  if (bend != 0.) {
    float scale = 1. + .088*strain;
    vec2 r = p - vec2(272. + 136.*scale, 458. - 246.*scale);
#ifdef LEAD
    // The bending aperture goes with the ruby. This row translation
    // does not change the derivative with respect to horizontal position.
    r.x += scale*turn(r.y/scale);
#endif
    float w = 1. - smoothstep(7.,24.,abs(r.y));
    float t = clamp((abs(r.x)-8.)/28.,0.,1.);
    float a = height*bend*w;
    p.x -= a*(1.-t*t*(3.-2.*t));
    density += a*sign(r.x)*6.*t*(1.-t)/28.;
  }
#endif
  vec3 cord = rock(1.86*p);
  float aperture = min(height,stone.x-p.x)-18.;
  vec2 uv = pane(p + grain.rb*vec2(3.,5.) + cord.rg*3.);
  float width = 2.55 + .075*height;
  float lod = log2(width*2.);
  vec3 c = glass(uv,lod);
  vec3 haze = glass(uv,lod+2.1);
  return (2.44*c*c*smoothstep(-width,width,aperture)
     + .29*haze*haze*smoothstep(-width*4.,width*4.,aperture))
     * sun.z * max(.16,1.+.84*cord.g+.65*cord.r)
#ifdef RUBY
     * density
#endif
     ;
}

// One block joint crosses the sill and continues down the rounded nose.
// Unroll the texture across the edge so the worn stone meets itself.
vec3 sill(vec2 top, float front) {
  vec2 s = top+vec2(0.,max(0.,front));
  vec3 a = rock(s*1.17);
  vec3 b = rock(s*.44+271.);
  vec3 grit = rock(s*3.25);
  vec3 chips = rock(s*7.);
  float seam = s.x - joint + 1.55*a.r + 1.6*b.b + .7*grit.r + .45*chips.r;
  float worn = smoothstep(.7,2.3,abs(seam)+.7*a.g+.95*grit.g+.85*chips.g);
  float bevel = exp(-sq((seam+2.6+.65*chips.g)/1.3))-.21*exp(-sq((seam-2.5)/1.6));
  float surface = .87 + .6*a.r + .62*a.g + .45*b.r + .41*grit.g + .4*chips.g;
  surface *= .21+.79*worn+.36*bevel;
  surface *= 1.-.63*smoothstep(.23,.5,-grit.r-.45*a.b-.31*chips.r);
  vec3 limestone = max(.045,surface)*vec3(1.,.89,.78);
  float dark = (.16+.84*smoothstep(1.,25.,s.y))*(.18+.82*smoothstep(0.,45.,stone.x-s.x));
  float ambient = .079 + .078*smoothstep(22.,80.,s.y);
  float occlusion = 1.-smoothstep(stone.x-7.,stone.x,top.x);
  vec3 light = dark * (ambient*vec3(1.,.92,.86) + occlusion*beam(top,a));

  // The chamfer loses direct sunlight where it turns away from the glass.
  float k = front+a.r*1.65+a.g*1.35+b.r*1.4+grit.b*.86+chips.g*.44;
  float brightness = .063+.041*exp(-sq((k-9.)/5.))-.043*exp(-sq((k-21.)/3.));
  brightness += .067*exp(-sq((k-27.)/2.4))-.037*exp(-sq((k-34.)/4.5));
  brightness *= 1.-.53*smoothstep(34.,96.,k);
  float edge = exp(-sq((k+3.)/4.));
  vec3 shade = brightness*vec3(.97,.91,.88);
  shade += light*.035*exp(-max(0.,front)*.04);
  shade += vec3(.014,.011,.008)*exp(-sq((k-14.)/1.1));
  vec3 ledge = mix(light,shade,smoothstep(-6.,4.,k))+.14*edge;
  float contact = smoothstep(stone.x-14.,stone.x,top.x)*(1.-smoothstep(-1.,10.,k));
  return limestone*mix(ledge,vec3(.027,.021,.019),contact);
}

// The right reveal falls into shadow. The coloured marks end at the sill.
vec3 jamb(float d, float h) {
  vec2 p = vec2(d+34.,h+43.);
  vec3 a = rock(p*1.08), b = rock(p*2.9);
  float x = d+a.r*2.2+.8*b.g;
  float course = abs(h-111.+a.b*2.2+1.3*b.r);
  float light = .068 + .042*exp(-sq((x-26.)/9.)) - .034*exp(-sq((x-43.)/5.));
  light *= 1.-.44*exp(-sq((x-72.)/2.7));
  light += .049*exp(-sq((x-77.)/3.2));
  light += .023*smoothstep(82.,132.,x);
  light *= (.32+.68*smoothstep(0.,28.,d)) * (.18+.82*smoothstep(0.,34.,h));
  float stonework = .81+.88*a.r+.6*a.g+.36*b.r+.45*b.g;
  stonework *= .37+.63*smoothstep(.9,3.6,course);
  return vec3(.95,.81,.71)*light*max(.08,stonework);
}

void main() {
  vec2 pixel = vec2(gl_FragCoord.x,size.y-gl_FragCoord.y);
  vec2 p = (pixel-camera.xy)*camera.z;
  p /= 1.+dot(projection.yz,p.yx);
  float z = p.y+camera.w*p.x;
  float d = z/stone.w;
  float side = projection.x;
  float u = stone.x+p.x-side*d;
  vec3 light;
  if (z>0. && (u<stone.x || d>=stone.z)) {
    float t = min(d,stone.z);
    light = sill(vec2(stone.x+p.x-side*t,t),z-stone.w*stone.z);
  }
  else if (p.x>0.)
    light = jamb(p.x/side,stone.w*p.x/side-z);
  else
    light = windowLight(vec2(stone.x+p.x,stone.y-z),min(-z,-p.x));

  vec2 uv = pixel/size;
  vec2 offset=(p+vec2(140.,44.))/vec2(216.,210.);
  light += .022*exp(-dot(offset,offset))*vec3(.7,.78,1.)+vec3(.0011,.0011,.0025);
  light *= 1.-1.03*dot(uv-.5,uv-.5);
  vec3 rgb=pow(1.-exp(-light*1.22),vec3(.50));
  color=vec4(rgb,1.);
}
