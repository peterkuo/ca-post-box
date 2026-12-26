// Minimalist Canada Post Flat Rate box geometric icon for ca-post-box.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function isBoxStroke(nx, ny) {
  // Isometric parcel box centred in [0,1]x[0,1]
  const top = [0.5, 0.19];
  const leftTop = [0.22, 0.34];
  const rightTop = [0.78, 0.34];
  const mid = [0.5, 0.49];
  const leftBot = [0.22, 0.67];
  const rightBot = [0.78, 0.67];
  const bot = [0.5, 0.82];
  // Tape flap accent line across top face
  const flapA = [0.36, 0.265];
  const flapB = [0.64, 0.415];

  const edges = [
    [top, leftTop], [top, rightTop], [leftTop, mid], [rightTop, mid],
    [leftTop, leftBot], [rightTop, rightBot], [mid, bot],
    [leftBot, bot], [rightBot, bot], [flapA, flapB]
  ];
  const stroke = 0.036;
  for (const [a, b] of edges) {
    if (distToSegment(nx, ny, a[0], a[1], b[0], b[1]) <= stroke) return true;
  }
  return false;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = (x + 0.5) / n;
      const ny = (y + 0.5) / n;
      const ink = isBoxStroke(nx, ny);
      data.writeUIntBE(ink ? 0xf5f3ec : 0xa62b2b, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
