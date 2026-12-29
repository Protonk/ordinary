import { joint, seat } from './sill.js';

const vertex = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(2.*p-1.,0.,1.);
}`;

async function texture(gl, unit, name) {
  const image = new Image();
  image.src = new URL('maps/' + name + '.jpg?waves', import.meta.url);
  await image.decode();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
}

export async function painter(canvas, fixed = false, controls = false) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
  if (!gl) throw Error('WebGL 2 unavailable');
  gl.disable(gl.DITHER);
  const program = gl.createProgram();
  function compile(type, code) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, code);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(program, sh);
  }
  const [source] = await Promise.all([
    fetch(new URL('window.glsl?lead', import.meta.url)).then((r) => r.text()),
    texture(gl, 0, 'rose'),
    texture(gl, 1, 'lime'),
    controls && texture(gl, 2, 'plain'),
  ]);
  compile(gl.VERTEX_SHADER, vertex);
  // Even with zero bend the extra arithmetic can change the last bit
  // on WebKit. Keep the earlier plates and the responsive window separate.
  const ruby = canvas.hasAttribute('data-ruby');
  const lead = canvas.hasAttribute('data-lead');
  const flags = (ruby ? '\n#define RUBY' : '') + (lead ? '\n#define LEAD' : '');
  compile(
    gl.FRAGMENT_SHADER,
    source.replace('#version 300 es', '#version 300 es' + flags),
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const loc = (key) => gl.getUniformLocation(program, key);
  const size = loc('size'), light = loc('sun'), dilation = loc('strain');
  const camera = loc('camera'), projection = loc('projection');
  const stone = loc('stone');
  gl.uniform1f(loc('joint'), joint);
  const rose = loc('rose'), relief = loc('relief'), angle = loc('bend');
  const shift = loc('bow');
  gl.uniform1i(loc('lime'), 1);
  let width, height;
  return ({ sun, strain, bend = 0, bow = 0 }, { plain = false, smooth = false } = {}) => {
    if (!controls && (plain || smooth)) throw Error('Surface controls unavailable');
    gl.uniform1i(rose, plain ? 2 : 0);
    gl.uniform1f(relief, smooth ? 0 : 1);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const scale = fixed
      ? 1
      : Math.min(devicePixelRatio, Math.sqrt(2400000 / (w * h)), 3500 / Math.max(w, h));
    const x = Math.max(1, Math.round(w * scale)), y = Math.max(1, Math.round(h * scale));
    if (x !== width || y !== height) {
      canvas.width = width = x;
      canvas.height = height = y;
      gl.viewport(0, 0, x, y);
      const pose = seat(x, y);
      gl.uniform4fv(stone, pose.stone);
      gl.uniform4fv(camera, pose.camera);
      gl.uniform3fv(projection, pose.projection);
      gl.uniform2f(size, x, y);
    }
    gl.uniform3fv(light, sun);
    gl.uniform1f(dilation, strain);
    if (ruby) gl.uniform1f(angle, bend);
    else if (bend !== 0) throw Error('Use the ruby plate to bend the light');
    if (lead) gl.uniform1f(shift, bow);
    else if (bow !== 0) throw Error('Use the moving lead to turn the mounting');
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
