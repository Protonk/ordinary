const vertex = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(2.*p-1.,0.,1.);
}`;

async function texture(gl, unit, name) {
  const image = new Image();
  image.src = new URL('maps/' + name + '.jpg', import.meta.url);
  await image.decode();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
}

export async function painter(canvas, fixed = false) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
  if (!gl) throw Error('WebGL 2 unavailable');
  const program = gl.createProgram();
  function compile(type, code) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, code);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(program, sh);
  }
  const [source] = await Promise.all([
    fetch(new URL('window.glsl', import.meta.url)).then((r) => r.text()),
    texture(gl, 0, 'rose'),
    texture(gl, 1, 'lime'),
  ]);
  compile(gl.VERTEX_SHADER, vertex);
  compile(gl.FRAGMENT_SHADER, source);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const loc = (key) => gl.getUniformLocation(program, key);
  const size = loc('size'), light = loc('sun'), dilation = loc('strain');
  gl.uniform1i(loc('rose'), 0);
  gl.uniform1i(loc('lime'), 1);
  return ({ sun, strain }) => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const scale = fixed
      ? 1
      : Math.min(devicePixelRatio, Math.sqrt(2400000 / (w * h)), 3500 / Math.max(w, h));
    if (canvas.width !== Math.round(w * scale) || canvas.height !== Math.round(h * scale)) {
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    gl.uniform2f(size, canvas.width, canvas.height);
    gl.uniform3fv(light, sun);
    gl.uniform1f(dilation, strain);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
