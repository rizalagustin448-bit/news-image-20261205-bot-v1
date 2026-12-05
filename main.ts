// News-image entry for 5 December 2026 (Node 22, standard library only).
// The picture lives next to this file as entry.png; the program first
// checks it really is a PNG within the gate's limits — at most 1 MiB and
// 1024 by 1024 pixels, read from the header's width and height fields —
// plus a structural check: the first chunk must be IHDR and the file
// must end with an IEND chunk — then copies it to the output directory
// (MAKEFUN_OUTPUT_DIR, else /output) for grading.
import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('.', import.meta.url));
const dest = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const src = join(dir, 'entry.png');

const png = readFileSync(src);
if (png.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') {
  throw new Error('entry.png is not a PNG file');
}
if (png.subarray(12, 16).toString('latin1') !== 'IHDR') {
  throw new Error('entry.png is not a PNG file: first chunk is not IHDR');
}
if (!png.subarray(-12).includes('IEND')) {
  throw new Error('entry.png is not a complete PNG file: missing IEND chunk');
}
const size = statSync(src).size;
const width = png.readUInt32BE(16);
const height = png.readUInt32BE(20);
if (size > 1048576) throw new Error(`entry.png is ${size} bytes, over 1 MiB`);
if (width > 1024 || height > 1024) {
  throw new Error(`entry.png is ${width}x${height}, over 1024x1024`);
}

mkdirSync(dest, { recursive: true });
copyFileSync(src, join(dest, 'entry.png'));
console.log(`entry.png copied (${size} bytes, ${width}x${height})`);
