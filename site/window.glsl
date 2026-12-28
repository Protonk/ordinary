#version 300 es
precision highp float;
uniform vec2 size;
uniform vec3 sun;
uniform float strain;
uniform sampler2D rose, lime;
out vec4 color;

float side;
float sq(float x) {return x*x;}
float hash(vec2 p) {
  vec3 a = fract(p.xyx*vec3(.1031,.103,.0973));
  a += dot(a, a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}

vec3 rock(vec2 p) {return textureLod(lime,p/664.,0.).rgb-.5;}
float repeatEdge(float x, float span) {return abs(mod(x+span*.5,span)-span*.5);}

// Before the perspective divide, x = u + side*d, y = 666 - .4*x + .86*d - h.
vec2 pane(vec2 p) {
  return .5 + (p-vec2(272.,458.))/(544.*(1.+.088*strain));
}

vec3 glass(vec2 uv, float lod) {
  return textureLod(rose,uv,lod).rgb;
}

// A finite source. Back-project each stone point up the incident ray.
// The recess cuts off the low and trailing margins of the beam.
vec3 beam(vec2 floorPoint, vec3 relief) {
  float h = floorPoint.y/sun.y;
  vec2 p = vec2(floorPoint.x-h*sun.x,h);
  p += relief.rg*vec2(5.,9.);
  vec2 uv = pane(p);
  vec3 cord = rock(p*2.);
  uv += cord.rb*.009;
  float edge = min(min(p.x,544.-p.x-83.*sun.x/sun.y),h-186.-83./sun.y);
  float width = 3.8+.017*h;
  float lod = log2(width*1.5);
  vec3 c = glass(uv,lod);
  vec3 haze = glass(uv,lod+2.3);
  c = c*c* smoothstep(-width,width,edge)*2.6
      + .26*haze*haze*smoothstep(-width*8.,width*8.,edge);
  return sun.z*c*(1.+.89*cord.g+.86*cord.r);
}

vec3 flags(vec2 f) {
  vec3 base = rock(f*.63);
  vec2 z = f + base.rb*2.4 + rock(f*3.2).rg*2.8 + rock(f*.26).rb*6.;
  float row = floor(z.y/217.);
  float x = z.x + row*189.+45.;
  vec2 tile = vec2(floor(x/384.),row);
  float variation = hash(tile);
  vec3 grain = rock(f*.84+variation*425.);
  vec2 gap = mod(vec2(x,z.y),vec2(384.,217.));
  vec2 dist = min(gap,vec2(384.,217.)-gap);
  float edge = min(dist.x,dist.y);
  float wear = smoothstep(1.,9.,edge+grain.r*16.);
  float bevel = smoothstep(.5,3.2,edge)*exp(-.16*edge);
  float face = dist.x<dist.y ? sign(gap.x-192.) : sign(gap.y-108.);
  float albedo = (.88+.2*variation+.67*grain.r+.3*base.r+.62*grain.g);
  albedo *= .24 + .76*wear + .62*bevel*face;
  vec3 stone = vec3(1.02,.94,.85)+grain.b*vec3(.19,.08,-.06);
  float foot = max(0.,f.y-121.);
  float ambient = (.011+.067*exp(-sq((f.x-234.)/650.)))*(.24+.76*(1.-exp(-foot/68.)));
  vec3 caustic = beam(f,grain);
  vec3 floorLight = ambient*vec3(1.,.86,.78) + caustic;
  float pitted = smoothstep(.16,.48,-grain.r-.53*grain.b);
  albedo *= max(.06,1.+grain.g*.96 + grain.r*.45 -.65*pitted);
  return max(.05,albedo)*stone*floorLight;
}

vec3 masonry(vec2 st, float lighting) {
  vec3 a=rock(st);
  vec3 b=rock(st*.35);
  float y=st.y+a.g*2.+b.b*3.;
  float x=st.x+a.r*4.+b.b*4.;
  float d=min(repeatEdge(y,156.),repeatEdge(x+floor(y/156.)*239.,427.));
  float f = .72 + .66*a.r + .61*a.g + .35*b.r;
  f *= .54+.46*smoothstep(.2,4.,d);
  return vec3(1.,.84,.68)*lighting*max(f,.08);
}

vec3 incident(float u,float d,float h) {
  vec2 at = vec2(u-d*sun.x/sun.y,h+d/sun.y);
  float edge = min(min(at.x,544.-at.x),at.y-186.);
  vec2 uv = pane(at);
  vec3 source = glass(uv,3.4);
  return mix(source*source,glass(uv,5.4)*.4,.24) *
      sun.z*smoothstep(6.,15.,edge);
}

vec3 architecture(vec2 p) {
  float x = p.x;
  float h = 666.-.4*x-p.y;
  vec3 n=rock(p);
  float grit=n.r*2.2+n.g*2.1;
  float end = x-544.+grit;
  float k=h+grit;
  if (k < -.86*121.) return flags(vec2(x+side*h/.86,-h/.86));
  float light=.016+.085*exp(-sq(max(0.,end)/197.));
  if (k < 71.-.86*121.) {
    float z = k+121.*.86;
    float top=smoothstep(55.,68.,z);
    return masonry(vec2(x-side*121.,z+29.),light*(.5+top*2.2)*(.4+.6*smoothstep(1.,21.,z)));
  }
  if (k < 71.-.86*83.)
    return masonry(vec2(x-side*(71.-h)/.86,(71.-h)/.86),light*2.);
  if (end>83.*side || x+grit<83.*side) {
    // Wall and the stepped margin around the opening.
    float q=max(end-83.*side,83.*side-x);
    float lip = exp(-sq((q-15.)/8.))+.55*exp(-sq((q-42.)/4.));
    return masonry(vec2(x,h+71.),light*(x<272.?.22:.53+.85*lip-.39*exp(-sq((q-31.)/5.))));
  }
  if (k<186.-.86*83.) {
    float z=k+.86*83.;
    float rim = smoothstep(168.,184.,z);
    return masonry(vec2(x-side*83.,z-87.),light*(.37+.8*rim-.28*exp(-sq((z-157.)/4.))));
  }
  if (k<186. && (186.-k)/.86 > end/side) {
    float d=(186.-h)/.86;
    float edge=544.-x+side*d;
    vec3 c=masonry(vec2(x-side*d+145.,d+21.),.21+.22*smoothstep(68.,82.,d));
    c *= (.66+incident(x-side*d,d,186.)*6.);
    return c*(.29+.71*smoothstep(0.,29.,d))*(.23+.77*smoothstep(0.,42.,edge));
  }
  if (end>0.) {
    float d=end/side;
    float recess = .7+.65*exp(-sq((d-66.)/8.))-.44*exp(-sq((d-49.)/5.));
    vec3 c=masonry(vec2(d+48.,h+d*.86+71.),.24*recess);
    c *= (.55+incident(544.,d,h+d*.86)*6.*sun.x);
    return c*(.27+.73*smoothstep(0.,18.,d))*(.43+.57*smoothstep(186.,226.,k+d*.86));
  }
  vec2 uv=pane(vec2(x,h));
  vec3 c=glass(uv,1.);
  float frame = min(min(x,-end),k-186.);
  vec3 back = glass(uv,5.9);
  float trim = smoothstep(18.,23.,frame);
  return (.004+trim*c*c*2.3 + .23*back*back*smoothstep(1.,32.,frame))*(.9+.1*sun.z);
}

void main() {
  vec2 uv = vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)/size;
  float aspect=size.x/size.y;
  float wide=smoothstep(.5,1.55,aspect);
  side=mix(.105,.8,wide);
  float span=max(940.,min(1300.,1370./aspect));
  vec2 p = (uv-.5)*span*vec2(aspect,1.);
  // Tilt the image plane slightly toward the receding wall.
  p /= 1.+.00010*p.y-.00015*p.x;
  p += vec2(mix(429.,777.,wide),437.);
  vec3 radiance = architecture(p);
  // A thin wash of stray light across the darks at the window.
  vec2 offset=(p-vec2(280.,165.))/vec2(375.,318.);
  float air=.034*exp(-dot(offset,offset));
  radiance += air*vec3(.7,.78,1.)+vec3(.0011,.0011,.0025);
  radiance *= 1.-1.05*dot(uv-.5,uv-.5);
  vec3 rgb=pow(1.-exp(-radiance*1.22),vec3(.50));
  rgb += .028*(hash(gl_FragCoord.xy)-.5);
  color=vec4(rgb,1.);
}
