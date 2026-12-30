type Ctx = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

/** Same yard every time, so a resize never rearranges the furniture. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function fade(ctx: Ctx, y0: number, y1: number, stops: [number, string][]) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  stops.forEach(([at, color]) => g.addColorStop(at, color));
  return g;
}
function glow(ctx: Ctx, x: number, y: number, r: number, rgb: string, alpha: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${alpha})`);
  g.addColorStop(0.35, `rgba(${rgb},${alpha * 0.38})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function blob(ctx: Ctx, x: number, y: number, rx: number, ry: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill();
}

function sky(ctx: Ctx, w: number, horizon: number, s: number, rand: () => number) {
  ctx.fillStyle = fade(ctx, 0, horizon, [[0, '#16153f'], [0.36, '#44307f'], [0.64, '#a34b8d'], [0.84, '#ee7c6c'], [1, '#ffc27d']]);
  ctx.fillRect(0, 0, w, horizon + 1);
  for (let i = 0; i < 70; i++) {
    const y = rand() ** 1.6 * horizon * 0.5;
    ctx.fillStyle = `rgba(255,246,226,${(0.2 + rand() * 0.65) * (1 - y / horizon)})`;
    ctx.beginPath(); ctx.arc(rand() * w, y, (0.5 + rand() * 1.1) * s, 0, TAU); ctx.fill();
  }
  glow(ctx, w * 0.62, horizon, 430 * s, '255,214,140', 0.75);
  // Long clouds, lit from underneath by the sun that just went down.
  for (const [cx, cy, size] of [[0.22, 0.45, 1], [0.76, 0.34, 1.2], [0.5, 0.66, 0.8], [0.97, 0.62, 0.8]]) {
    const puffs = Array.from({ length: 9 }, (_, i) => {
      const t = i / 8 - 0.5;
      return { x: cx * w + t * 330 * s * size, y: cy * horizon + (rand() - 0.5) * 13 * s, rx: (56 + rand() * 40) * s * size, ry: (20 * (1 - Math.abs(t) * 1.4) + 5) * s * size };
    });
    // One path per layer, so overlapping puffs merge instead of showing rings.
    for (const [dy, color] of [[5, 'rgba(255,170,142,.42)'], [0, 'rgba(136,74,150,.62)']] as [number, string][]) {
      ctx.fillStyle = color; ctx.beginPath();
      puffs.forEach((c) => { ctx.moveTo(c.x + c.rx, c.y + dy * s); ctx.ellipse(c.x, c.y + dy * s, c.rx, c.ry, 0, 0, TAU); });
      ctx.fill();
    }
  }
}

function neighbors(ctx: Ctx, w: number, horizon: number, s: number) {
  ctx.fillStyle = '#754279';
  ctx.beginPath(); ctx.moveTo(0, horizon);
  for (let x = 0; x <= w + 20; x += 20) ctx.lineTo(x, horizon - (112 + Math.sin(x / (150 * s) + 1) * 26 + Math.sin(x / (57 * s)) * 9) * s);
  ctx.lineTo(w, horizon); ctx.fill();
  const house = (x: number, width: number, height: number, lit: number[]) => {
    const top = horizon - height * s, hw = width * s;
    ctx.fillStyle = '#3d2859'; ctx.fillRect(x, top, hw, height * s);
    ctx.fillRect(x + hw * 0.72, top - 92 * s, 21 * s, 64 * s);
    ctx.fillStyle = '#2c1d48';
    ctx.beginPath(); ctx.moveTo(x - 20 * s, top); ctx.lineTo(x + hw * 0.5, top - 80 * s); ctx.lineTo(x + hw + 20 * s, top); ctx.fill();
    ctx.strokeStyle = '#d9797b'; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.moveTo(x + hw * 0.5, top - 80 * s); ctx.lineTo(x + hw + 20 * s, top); ctx.stroke();
    lit.forEach((at) => {
      const wx = x + hw * at, wy = top + 18 * s;
      glow(ctx, wx + 13 * s, wy + 17 * s, 66 * s, '255,196,104', 0.5);
      ctx.fillStyle = '#ffd98c'; ctx.fillRect(wx, wy, 28 * s, 34 * s);
      ctx.fillStyle = '#6b3b52'; ctx.fillRect(wx + 12.5 * s, wy, 3 * s, 34 * s); ctx.fillRect(wx, wy + 15 * s, 28 * s, 3 * s);
    });
  };
  house(w * 0.3, 240, 104, [0.16, 0.62]);
  house(w * 0.76, 210, 124, [0.4]);
}

function tree(ctx: Ctx, x: number, base: number, s: number, rand: () => number) {
  ctx.strokeStyle = '#2a1939'; ctx.lineCap = 'round';
  for (const [dx, dy, width] of [[0, -330, 42], [-120, -400, 20], [126, -390, 22], [36, -450, 18]]) {
    ctx.lineWidth = width * s; ctx.beginPath(); ctx.moveTo(x, base);
    ctx.quadraticCurveTo(x + 6 * s, base - 190 * s, x + dx * s, base + dy * s); ctx.stroke();
  }
  const leaf = (color: string, count: number, spread: number, lift: number) => {
    for (let i = 0; i < count; i++) {
      const a = rand() * TAU, d = Math.sqrt(rand()) * spread;
      blob(ctx, x + Math.cos(a) * d * 1.3 * s, base - (430 + lift) * s + Math.sin(a) * d * 0.72 * s, (22 + rand() * 24) * s, (17 + rand() * 16) * s, color);
    }
  };
  leaf('#231b46', 90, 175, 0); leaf('#2f2b5c', 60, 165, 14); leaf('#43407a', 34, 150, 38);
  // The side facing the sunset catches a little of it.
  for (let i = 0; i < 90; i++) {
    const a = -0.85 + rand() * 1.5, d = 60 + Math.sqrt(rand()) * 118;
    blob(ctx, x + Math.cos(a) * d * 1.3 * s, base - 444 * s + Math.sin(a) * d * 0.72 * s, (5 + rand() * 6) * s, (3 + rand() * 3) * s, `rgba(${rand() < 0.5 ? '176,98,142' : '122,76,140'},${0.25 + (d - 60) / 200})`);
  }
}

function fence(ctx: Ctx, w: number, top: number, bottom: number, s: number, rand: () => number) {
  ctx.fillStyle = '#2b1b36'; ctx.fillRect(0, top + 22 * s, w, bottom - top - 22 * s);
  const board = 45 * s;
  const tones = ['#8f5a5c', '#9b6460', '#84525a', '#a26c63', '#7c4c57'];
  for (let x = -board * rand(); x < w; x += board) {
    const y = top + rand() * 7 * s, bw = board - 4 * s, notch = 9 * s;
    ctx.fillStyle = tones[Math.floor(rand() * tones.length)];
    ctx.beginPath(); ctx.moveTo(x, bottom); ctx.lineTo(x, y + notch); ctx.lineTo(x + notch, y); ctx.lineTo(x + bw - notch, y); ctx.lineTo(x + bw, y + notch); ctx.lineTo(x + bw, bottom); ctx.fill();
    ctx.strokeStyle = 'rgba(52,26,48,.35)'; ctx.lineWidth = 1.3 * s;
    for (let i = 0; i < 3; i++) {
      const gx = x + (0.2 + i * 0.28 + rand() * 0.08) * bw;
      ctx.beginPath(); ctx.moveTo(gx, y + 14 * s); ctx.bezierCurveTo(gx + 5 * s, y + 70 * s, gx - 6 * s, y + 130 * s, gx + 2 * s, bottom); ctx.stroke();
    }
    if (rand() < 0.4) { const ky = y + (40 + rand() * 130) * s; blob(ctx, x + bw * 0.5, ky, 4.5 * s, 7 * s, '#5f3544'); blob(ctx, x + bw * 0.5, ky, 2 * s, 3.6 * s, '#3b2030'); }
    ctx.fillStyle = 'rgba(255,196,150,.45)'; ctx.fillRect(x + notch, y, bw - notch * 2, 2.5 * s);
    ctx.fillStyle = 'rgba(255,190,160,.14)'; ctx.fillRect(x, y + notch, 3 * s, bottom - y);
    for (const ny of [54, 164]) { blob(ctx, x + bw * 0.28, top + ny * s, 1.7 * s, 1.7 * s, '#3a2233'); blob(ctx, x + bw * 0.72, top + ny * s, 1.7 * s, 1.7 * s, '#3a2233'); }
  }
  ctx.fillStyle = fade(ctx, top, bottom, [[0, 'rgba(30,14,50,0)'], [1, 'rgba(30,14,50,.6)']]);
  ctx.fillRect(0, top, w, bottom - top);
}

function lights(ctx: Ctx, w: number, points: [number, number, number][], s: number) {
  const colors = ['255,205,110', '255,138,120', '126,226,208', '255,170,214'];
  let n = 0;
  for (let k = 0; k < points.length - 1; k++) {
    const [x0, y0] = points[k], [x1, y1, sag] = points[k + 1], mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag * 2;
    ctx.strokeStyle = '#1d1230'; ctx.lineWidth = 2.6 * s;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
    const count = Math.max(3, Math.round((x1 - x0) / (62 * s)));
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * mx + t * t * x1, y = u * u * y0 + 2 * u * t * my + t * t * y1;
      if (x < -40 || x > w + 40) continue;
      const rgb = colors[n++ % colors.length];
      glow(ctx, x, y + 16 * s, 74 * s, rgb, 0.6);
      ctx.fillStyle = '#1d1230'; ctx.fillRect(x - 3.5 * s, y, 7 * s, 9 * s);
      blob(ctx, x, y + 17 * s, 7.5 * s, 9.5 * s, `rgb(${rgb})`);
      blob(ctx, x - 1 * s, y + 16 * s, 3.8 * s, 5.4 * s, '#fffbea');
    }
  }
}

function lawn(ctx: Ctx, w: number, top: number, h: number, s: number, rand: () => number) {
  ctx.fillStyle = fade(ctx, top, h, [[0, '#2f5a58'], [0.35, '#2c6b57'], [1, '#17403f']]);
  ctx.fillRect(0, top, w, h - top);
  ctx.fillStyle = 'rgba(160,220,150,.09)';
  for (let i = -8; i < 9; i += 2) {
    ctx.beginPath(); ctx.moveTo(w / 2 + i * 62 * s, top); ctx.lineTo(w / 2 + (i + 1) * 62 * s, top);
    ctx.lineTo(w / 2 + (i + 1) * 190 * s, h); ctx.lineTo(w / 2 + i * 190 * s, h); ctx.fill();
  }
  ctx.lineCap = 'round';
  const blades = Math.min(2600, Math.round(w * 1.7 / s));
  for (let i = 0; i < blades; i++) {
    // The first few hundred hide the seam where the fence meets the grass.
    const depth = i < blades * 0.22 ? 0 : (i / blades) ** 1.2, y = top + 6 * s + depth * (h - top), len = (8 + depth * 17) * s * (0.6 + rand() * 0.7), x = rand() * w;
    ctx.strokeStyle = ['#3e7f62', '#5a9a69', '#2a5d54', '#80b577'][Math.floor(rand() * 4)];
    ctx.globalAlpha = 0.4 + rand() * 0.4; ctx.lineWidth = (1 + depth * 1.3) * s;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + (rand() - 0.5) * 5 * s, y - len * 0.6, x + (rand() - 0.5) * 13 * s, y - len); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function pool(ctx: Ctx, x: number, y: number, s: number) {
  blob(ctx, x + 8 * s, y + 38 * s, 158 * s, 25 * s, 'rgba(10,28,38,.45)');
  const wall = (dy: number, color: string) => { ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y + dy * s, 148 * s, 31 * s, 0, 0, Math.PI); ctx.lineTo(x - 148 * s, y); ctx.ellipse(x, y, 148 * s, 31 * s, 0, Math.PI, 0, true); ctx.fill(); };
  wall(34, '#d1567f'); wall(23, '#ffd071'); wall(12, '#35a6b8');
  blob(ctx, x, y, 148 * s, 31 * s, '#5fd0d6'); blob(ctx, x, y + 2 * s, 133 * s, 24 * s, '#2b6f9e');
  ctx.save(); ctx.beginPath(); ctx.ellipse(x, y + 2 * s, 133 * s, 24 * s, 0, 0, TAU); ctx.clip();
  for (const [dx, dy, rx, c] of [[30, -8, 70, '255,178,140'], [-46, 3, 46, '255,205,110'], [58, 9, 40, '126,226,208'], [-14, 14, 60, '255,150,170']] as [number, number, number, string][]) blob(ctx, x + dx * s, y + dy * s, rx * s, 3 * s, `rgba(${c},.6)`);
  ctx.restore();
}

function flamingo(ctx: Ctx, x: number, y: number, s: number, flip: number) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s); ctx.lineCap = 'round';
  blob(ctx, 4, 2, 30, 6, 'rgba(10,28,38,.4)');
  ctx.strokeStyle = '#3a2440'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-6, -48); ctx.lineTo(-8, 0); ctx.moveTo(9, -48); ctx.lineTo(8, 1); ctx.stroke();
  ctx.fillStyle = '#ff6f9f'; ctx.beginPath(); ctx.moveTo(-44, -66); ctx.quadraticCurveTo(-8, -98, 26, -72); ctx.quadraticCurveTo(24, -42, -4, -45); ctx.quadraticCurveTo(-28, -47, -44, -66); ctx.fill();
  ctx.fillStyle = '#d94a83'; ctx.beginPath(); ctx.moveTo(-36, -65); ctx.quadraticCurveTo(-8, -78, 12, -64); ctx.quadraticCurveTo(-6, -50, -36, -65); ctx.fill();
  ctx.strokeStyle = '#ff6f9f'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(20, -70); ctx.bezierCurveTo(50, -92, 6, -112, 26, -130); ctx.stroke();
  blob(ctx, 30, -131, 10, 8.5, '#ff86ae'); blob(ctx, 33, -133, 1.8, 1.8, '#2b1636');
  ctx.fillStyle = '#ffd8a0'; ctx.beginPath(); ctx.moveTo(38, -135); ctx.quadraticCurveTo(54, -131, 47, -118); ctx.lineTo(37, -126); ctx.fill();
  ctx.fillStyle = '#2b1636'; ctx.beginPath(); ctx.moveTo(49, -126); ctx.lineTo(47, -117); ctx.lineTo(43, -121); ctx.fill();
  ctx.restore();
}

function lawnChair(ctx: Ctx, x: number, y: number, s: number) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  blob(ctx, 0, 2, 66, 9, 'rgba(10,28,38,.42)');
  const slats = (x0: number, y0: number, x1: number, y1: number, wide: number, count: number) => {
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count, px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t;
      ctx.strokeStyle = i % 2 ? '#fff0cf' : '#3fb7ad'; ctx.lineWidth = Math.hypot(x1 - x0, y1 - y0) / count * 0.86;
      ctx.beginPath(); ctx.moveTo(px - wide, py); ctx.lineTo(px + wide, py); ctx.stroke();
    }
  };
  ctx.strokeStyle = '#b9b2cc'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-46, -42); ctx.lineTo(34, 0); ctx.moveTo(46, -42); ctx.lineTo(-34, 0); ctx.stroke();
  slats(4, -124, 0, -56, 38, 6); slats(0, -48, 0, -30, 43, 2);
  ctx.strokeStyle = '#dcd6e8'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-42, -44); ctx.lineTo(-38, -128); ctx.lineTo(46, -128); ctx.lineTo(42, -44); ctx.stroke();
  ctx.lineWidth = 7; ctx.strokeStyle = '#fff0cf'; ctx.beginPath(); ctx.moveTo(-58, -70); ctx.lineTo(-40, -70); ctx.moveTo(43, -70); ctx.lineTo(60, -70); ctx.stroke();
  ctx.restore();
}

function table(ctx: Ctx, w: number, top: number, h: number, s: number, rand: () => number) {
  ctx.fillStyle = 'rgba(12,8,28,.4)'; ctx.fillRect(0, top - 9 * s, w, 12 * s);
  const boards = 3, bh = (h - top) / boards;
  for (let i = 0; i < boards; i++) {
    const y = top + i * bh;
    ctx.fillStyle = ['#a4655a', '#965a55', '#874e50'][i]; ctx.fillRect(0, y, w, bh);
    ctx.fillStyle = 'rgba(255,205,160,.4)'; ctx.fillRect(0, y, w, 2);
    ctx.fillStyle = 'rgba(30,12,34,.7)'; ctx.fillRect(0, y + bh - 3, w, 3);
    ctx.strokeStyle = 'rgba(60,26,44,.32)'; ctx.lineWidth = 1.4;
    for (let k = 0; k < 4; k++) {
      const gy = y + bh * (0.2 + k * 0.2);
      ctx.beginPath(); ctx.moveTo(0, gy);
      for (let x = 0; x < w; x += 160) ctx.bezierCurveTo(x + 50, gy + (rand() - 0.5) * 9, x + 110, gy + (rand() - 0.5) * 9, x + 160, gy);
      ctx.stroke();
    }
  }
}

/** Paints the yard the bubbles float through. It is a texture, so every bubble bends it. */
export function paintBackyard(width: number, height: number, scale: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale); canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);
  const rand = seeded(7);
  const s = Math.max(0.5, Math.min(1.5, height / 900, width / 620));
  const tableTop = height - Math.max(84, 104 * s);
  const grassTop = tableTop - 170 * s, fenceTop = grassTop - 205 * s;
  sky(ctx, width, fenceTop + 40 * s, s, rand);
  neighbors(ctx, width, fenceTop + 40 * s, s);
  const treeX = Math.min(width * 0.1, 150 * s);
  tree(ctx, treeX, grassTop, s, rand);
  fence(ctx, width, fenceTop, grassTop, s, rand);
  lights(ctx, width, [[-60 * s, fenceTop - 150 * s, 0], [treeX + 90 * s, fenceTop - 118 * s, 20 * s], [width * 0.58, fenceTop - 74 * s, 62 * s], [width + 40 * s, fenceTop - 160 * s, 66 * s]], s);
  // The pole holding the middle of the string up.
  ctx.fillStyle = '#2a1939'; ctx.fillRect(width * 0.58 - 4 * s, fenceTop - 80 * s, 8 * s, 110 * s);
  lawn(ctx, width, grassTop, tableTop + 6, s, rand);
  lawnChair(ctx, width * 0.36, grassTop + 74 * s, s);
  flamingo(ctx, width * 0.9, grassTop + 66 * s, s, -1);
  flamingo(ctx, width * 0.965, grassTop + 96 * s, s * 0.92, -1);
  pool(ctx, width * 0.67, grassTop + 92 * s, s * 0.95);
  table(ctx, width, tableTop, height, s, rand);
  return canvas;
}
