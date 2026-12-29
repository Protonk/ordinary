// node experiments/luna.mjs with Playwright and its Chromium installed.
// Serve only the local window. The calculation and covers live in memory.
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const browser = await require('playwright').chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 720, height: 450 }, deviceScaleFactor: 1 });
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== 'https://ordinary.test') return route.abort();
    const name = url.pathname === '/window/' ? '/window/index.html' : url.pathname;
    return route.fulfill({ path: fileURLToPath(new URL('../site' + name, import.meta.url)) });
  });
  await page.addInitScript(() => {
    globalThis.requestAnimationFrame = (f) => (globalThis.expose = f, 1);
  });
  await page.goto('https://ordinary.test/window/');
  await page.waitForFunction(() => globalThis.expose, null, { polling: 50 });
  const plates = process.argv.includes('--plates');
  const audit = plates || process.argv.includes('--audit');
  const report = await page.evaluate(measure, { audit, plates });
  if (plates) {
    const dir = new URL('../site/studies/joint/', import.meta.url);
    await mkdir(dir, { recursive: true });
    for (const [name, jpeg] of Object.entries(report.images)) {
      await writeFile(new URL(name, dir), Buffer.from(jpeg, 'base64'));
    }
    delete report.images;
  }
  console.log(JSON.stringify(
    {
      playwright: require('playwright/package.json').version,
      chromium: browser.version(),
      ...report,
    },
    null,
    2,
  ));
} finally {
  await browser.close();
}

async function measure({ audit, plates }) {
  const { painter } = await import('/painter.js?lead');
  const { windowSitting } = await import('/light.js?lead');
  const { seat, joint } = await import('/sill.js');
  const original = document.querySelector('canvas');
  const canvas = document.body.appendChild(original.cloneNode());
  const draw = await painter(canvas, true);
  const actual = original.getContext('webgl2'), gl = canvas.getContext('webgl2');
  const w = 720, h = 450, pixels = new Uint8Array(w * h * 4), check = pixels.slice();
  const red = (p, k, margin = 24) => Math.max(0, p[k] - Math.max(p[k + 1], p[k + 2]) - margin);
  const { sill } = seat(w, h);
  function aperture(half) {
    const sides = [[], []];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const [u, d] = sill(x + .5, h - y - .5);
        if (u >= joint - half && u < joint + half && d >= 10 && d < 46) {
          sides[Number(u >= joint)].push(4 * (y * w + x));
        }
      }
    }
    return sides;
  }
  const sides = aperture(25);

  gl.activeTexture(gl.TEXTURE0);
  const open = gl.getParameter(gl.TEXTURE_BINDING_2D);
  const rose = new Image();
  rose.src = '/maps/rose.jpg?waves';
  await rose.decode();
  const page = document.createElement('canvas');
  page.width = rose.width;
  page.height = rose.height;
  const ink = page.getContext('2d');
  ink.drawImage(rose, 0, 0);
  const map = ink.getImageData(0, 0, page.width, page.height).data;

  // Use the 2d decoding only to find the runs to black out. Leave every
  // other texel in the original WebGL decoding, including the blue surrounds.
  function cover(centres, whole = false) {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, rose);
    for (const c of centres) {
      for (let y = 15; y < 132; y++) {
        let n = 0;
        for (let x = c - 90; x <= c + 90; x++) {
          if (x < c + 90 && (whole || red(map, 4 * (y * page.width + x)))) n++;
          else if (n) {
            gl.texSubImage2D(
              gl.TEXTURE_2D,
              0,
              x - n,
              y,
              n,
              1,
              gl.RGB,
              gl.UNSIGNED_BYTE,
              new Uint8Array(3 * n),
            );
            n = 0;
          }
        }
      }
    }
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    return texture;
  }
  const ruby = cover([1152]), neighbours = cover([960, 1344]);

  function read(ctx, out) {
    if (ctx.isContextLost() || ctx.drawingBufferWidth !== w || ctx.drawingBufferHeight !== h) {
      throw Error('missing plate');
    }
    ctx.readPixels(0, 0, w, h, ctx.RGBA, ctx.UNSIGNED_BYTE, out);
    if (ctx.getError() !== ctx.NO_ERROR) throw Error('webgl error');
  }
  function photo(frame, texture, area = sides, margin = 24) {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    draw(frame);
    read(gl, pixels);
    return area.map((indices) => indices.reduce((sum, k) => sum + red(pixels, k, margin), 0));
  }
  const total = ([l, r]) => l + r;
  function test(frame, i) {
    const bare = photo(frame, open);
    if (i !== undefined) {
      globalThis.expose(5 + 6000 * i);
      read(actual, check);
      if (check.some((v, k) => pixels[k] !== v)) throw Error('original differs at ' + i);
    }
    const covered = photo(frame, ruby);
    const loss = total(bare) - total(covered);
    const right = loss > 0 ? (bare[1] - covered[1]) / loss : null;
    if (i === undefined) return right;
    const adjacent = photo(frame, neighbours);
    const fromRuby = loss / total(bare), fromOthers = 1 - total(adjacent) / total(bare);
    const pass = fromRuby > .5 && Math.abs(fromOthers) < .05;
    return { i, bare, covered, adjacent, fromRuby, fromOthers, right, pass };
  }
  const sample = windowSitting({ lead: true, ruby: true });
  const frames = Array.from({ length: 87 }, (_, i) => sample(6 * i));
  const shots = frames.map(test);
  let pairs = 0, returns = 0, cancellations = 0, strongest = null;
  const hits = [];
  for (const a of shots) {
    if (!a.pass) continue;
    for (let j = a.i + 8; j < shots.length; j += 8) {
      const b = shots[j];
      if (!b.pass) continue;
      ++pairs;
      if (Math.abs(b.right - a.right) > .01) continue;
      ++returns;
      const x = test({ ...frames[j], bow: frames[a.i].bow });
      const y = test({ ...frames[a.i], bow: frames[j].bow });
      if (x === null || y === null) throw Error('missing mixed signal');
      const steps = [x - a.right, b.right - x, y - a.right, b.right - y];
      const strength = Math.min(...steps.map(Math.abs));
      if (strength >= .05) {
        ++cancellations; // the sum of each pair is within .01 of zero
        hits.push([a.i, j]);
      }
      if (!strongest || strength > strongest.strength) {
        strongest = { a: a.i, b: j, right: [a.right, x, y, b.right], steps, strength };
      }
    }
  }
  const gpu = gl.getExtension('WEBGL_debug_renderer_info');
  const report = {
    renderer: gpu && gl.getParameter(gpu.UNMASKED_RENDERER_WEBGL),
    target: [shots[0], shots[16]],
    count: shots.length,
    misses: shots.filter((p) => !p.pass),
    leastRuby: Math.min(...shots.map((p) => p.fromRuby)),
    mostNeighbours: Math.max(...shots.map((p) => Math.abs(p.fromOthers))),
    pairs,
    returns,
    cancellations,
    strongest,
  };
  if (!audit) return report;

  // Checks added after the first run. Keep the published pair fixed even
  // when a different renderer changes which pair wins.
  const a = frames[25], b = frames[73];
  const square = {
    '025.jpg': a,
    '073-bow025.jpg': { ...b, bow: a.bow },
    '025-bow073.jpg': { ...a, bow: b.bow },
    '073.jpg': b,
  };
  const sham = cover([]), box = cover([1152], true);
  const narrow = aperture(20), wide = aperture(30);
  const checks = {};
  if (plates) report.images = {};
  for (const [name, frame] of Object.entries(square)) {
    const bare = photo(frame, open);
    if (plates) {
      const crop = document.createElement('canvas');
      crop.width = 360;
      crop.height = 252;
      crop.getContext('2d').drawImage(canvas, 216, 144, 360, 252, 0, 0, 360, 252);
      report.images[name] = crop.toDataURL('image/jpeg', .94).split(',')[1];
    }
    check.set(pixels);
    photo(frame, sham);
    if (pixels.some((v, k) => check[k] !== v)) throw Error('sham cover changed the print');
    const share = (area, margin, mask = ruby) => {
      const before = photo(frame, open, area, margin), after = photo(frame, mask, area, margin);
      return (before[1] - after[1]) / (total(before) - total(after));
    };
    checks[name] = {
      bare,
      covered: photo(frame, ruby),
      adjacent: photo(frame, neighbours),
      right: share(sides, 24),
      wholeBox: share(sides, 24, box),
      half20: share(narrow, 24),
      half30: share(wide, 24),
      margin0: share(sides, 0),
      margin36: share(sides, 36),
    };
  }
  const { opening } = await import('/opening.js');
  // Shots 052 and 060 blend attempts 47,48 and 53,54 respectively.
  const quiet = { path: opening.slice(47, 55), right: [shots[52].right, shots[60].right] };
  report.followUp = { hits, quiet, checks };
  return report;
}
