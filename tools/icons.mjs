// Original origami fold-clap icon artwork (washi paper, vermilion crease, colliding sumi ink dots).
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

mkdirSync('icons', { recursive: true });

for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const half = n / 2;
  const pad = n * 0.13;
  const dotR = n * 0.105;
  const ringOuter = n * 0.145;
  const ringInner = n * 0.125;

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      let color = 0xf3efe6; // warm linen backdrop

      // Paper sheet square
      if (x >= pad && x < n - pad && y >= pad && y < n - pad) {
        // Right half slightly shaded like a lifted origami flap
        color = x > half ? 0xefeae0 : 0xfcfbf7;

        // Subtle border
        if (x < pad + n * 0.014 || x >= n - pad - n * 0.014 ||
            y < pad + n * 0.014 || y >= n - pad - n * 0.014) {
          color = 0xd8d1c5;
        }

        // Vermilion center crease line
        if (Math.abs(x - half) < n * 0.018) {
          color = 0xd64527;
        }

        // Left sumi ink dot + sage halo
        const lx = n * 0.32, ly = half;
        const ld = Math.hypot(x - lx, y - ly);
        if (ld < dotR) {
          color = 0x1f2421;
        } else if (ld >= ringInner && ld <= ringOuter) {
          color = 0x2f5242;
        }

        // Right colliding dot + gold-vermilion glow halo
        const rx = n * 0.68, ry = half;
        const rd = Math.hypot(x - rx, y - ry);
        if (rd < dotR) {
          color = 0x1f2421;
        } else if (rd >= ringInner && rd <= ringOuter) {
          color = 0xd64527;
        }
      }

      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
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
