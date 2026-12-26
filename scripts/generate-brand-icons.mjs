// Regenerates every raster brand asset from the style-guide submodule's icon.svg, the logo for sizes under 60px:
// app icons and favicon. The event placeholder uses the scene from horizontal.svg. The apple icon is the kit's own full-bleed square icon.
// Run with `pnpm brand:icons` after bumping the submodule or running `pnpm brand:kit`, then commit the outputs.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const path = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const BLACK = '#000000';
const CLEAR = { r: 0, g: 0, b: 0, alpha: 0 };

const ICON_SVG = path('_ds/style-guide/assets/logo/icon.svg');
const SQUARE_ICON = path('brand-kit/social/foto-perfil.png');
const PADDING = 0.08; // icon-192/512 and favicon: transparent, 8% padding per side
const MASKABLE_SCALE = 0.78; // the icon is a disc; it must fit the 80% circle

// Event placeholder: the scene from the horizontal logo's blue panel, with the waves repeated to fill the width.
// Coordinates are the logo's own units. The tower sits at x 101-200, y 70-240.
const PLACEHOLDER = { width: 1200, height: 800, scale: 1.9, centerX: 150, centerY: 153 };
const TOWER = { x0: 101, y0: 69.8, x1: 200.2, y1: 240 };

// Render the SVG large and trim it, so sizing works on the visible mark, not the viewBox margins.
const trimmed = async (file) => sharp(await readFile(file), { density: 72 * 4 }).trim().png().toBuffer();
const disc = await trimmed(ICON_SVG);

const fit = (box) =>
  sharp(disc).resize(Math.round(box), Math.round(box), { fit: 'contain', background: CLEAR }).toBuffer();

async function icon(width, height, scale, background) {
  const png = await sharp({ create: { width, height, channels: 4, background: background ?? CLEAR } })
    .composite([{ input: await fit(width * scale), gravity: 'center' }])
    .png()
    .toBuffer();
  // Opaque icons drop the alpha channel entirely (iOS paints transparency black).
  return background ? sharp(png).removeAlpha().png().toBuffer() : png;
}

const transparent = (size) => icon(size, size, 1 - 2 * PADDING);

// ICO container: 6-byte header, one 16-byte directory entry per image, then the PNG payloads.
function packIco(pngs) {
  const header = Buffer.alloc(6 + 16 * pngs.length);
  header.writeUInt16LE(1, 2); // type 1 = icon
  header.writeUInt16LE(pngs.length, 4);
  let offset = header.length;
  pngs.forEach(({ size, data }, i) => {
    const entry = 6 + 16 * i;
    header.writeUInt8(size, entry);
    header.writeUInt8(size, entry + 1);
    header.writeUInt16LE(1, entry + 4); // color planes
    header.writeUInt16LE(32, entry + 6); // bits per pixel
    header.writeUInt32LE(data.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...pngs.map((p) => p.data)]);
}

async function eventPlaceholder() {
  const logo = await readFile(path('_ds/style-guide/assets/logo/horizontal.svg'), 'utf8');
  const sun = logo.match(/<circle [^>]*\/>/)?.[0];
  const scene = logo.match(/<g clip-path="url\(#sdq7-mark\)">(.*?)<\/g>/s)?.[1];
  const paths = scene?.match(/<path [^>]*\/>/g) ?? [];
  assert.ok(sun && paths.length === 7, 'horizontal.svg: the panel changed, update eventPlaceholder()');
  const [landmarks, waves] = [paths.slice(0, 4).join(''), paths.slice(4)];
  const { width, height, scale, centerX, centerY } = PLACEHOLDER;
  const [w, h] = [width / scale, height / scale];
  // One wave path is 300 units wide, so three copies cover the image.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${centerX - w / 2} ${centerY - h / 2} ${w} ${h}">
    <rect x="-300" y="-300" width="900" height="900" fill="#0086ff"/>${sun}${landmarks}
    ${waves.map((wave) => [-300, 0, 300].map((x) => `<g stroke-linecap="round" transform="translate(${x} 0)">${wave}</g>`).join('')).join('')}
    <rect x="-300" y="285" width="900" height="300" fill="${BLACK}"/></svg>`;
  return sharp(Buffer.from(svg)).removeAlpha().png().toBuffer();
}

const icoSizes = [16, 32, 48];
const outputs = {
  'public/brand/icon-192.png': await transparent(192),
  'public/brand/icon-512.png': await transparent(512),
  'public/brand/icon-maskable-512.png': await icon(512, 512, MASKABLE_SCALE, BLACK),
  'public/brand/event-placeholder.png': await eventPlaceholder(),
  'public/brand/apple-icon.png': await sharp(SQUARE_ICON).resize(180, 180).removeAlpha().png().toBuffer(),
  'src/app/favicon.ico': packIco(
    await Promise.all(icoSizes.map(async (size) => ({ size, data: await transparent(size) }))),
  ),
};
for (const [file, data] of Object.entries(outputs)) await writeFile(path(file), data);

// Self-checks: re-read the written files.

// Bounding box of every pixel that differs from the black background.
async function markBox(file) {
  const { data, info } = await sharp(path(file)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let [x0, y0, x1, y1] = [Infinity, Infinity, -1, -1];
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const i = (y * info.width + x) * info.channels;
      if ([0, 1, 2].some((k) => data[i + k] > 8)) {
        [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x + 1), Math.max(y1, y + 1)];
      }
    }
  }
  assert.ok(x1 > 0, `${file}: no mark pixels found`);
  return { x0, y0, x1, y1, width: info.width, height: info.height };
}

const ico = await readFile(path('src/app/favicon.ico'));
assert.equal(ico.readUInt16LE(2), 1, 'favicon.ico: not an icon file');
assert.equal(ico.readUInt16LE(4), icoSizes.length, 'favicon.ico: wrong image count');
for (const [i, size] of icoSizes.entries()) {
  const entry = 6 + 16 * i;
  assert.deepEqual([ico[entry], ico[entry + 1]], [size, size], `favicon.ico: entry ${i} size`);
  const png = ico.subarray(ico.readUInt32LE(entry + 12), ico.readUInt32LE(entry + 12) + ico.readUInt32LE(entry + 8));
  const meta = await sharp(png).metadata();
  assert.deepEqual([meta.format, meta.width, meta.height], ['png', size, size], `favicon.ico: payload ${i}`);
}

const maskable = await markBox('public/brand/icon-maskable-512.png');
// The disc's box is centered, so its half-width is its radius.
for (const edge of [256 - maskable.x0, maskable.x1 - 256, 256 - maskable.y0, maskable.y1 - 256]) {
  assert.ok(edge <= 0.4 * 512, `icon-maskable-512.png: disc reaches ${edge}px from center, outside the 80% circle`);
}

// Read the raw channels as written: an alpha channel, if present, must be fully opaque.
const apple = await sharp(path('public/brand/apple-icon.png')).raw().toBuffer({ resolveWithObject: true });
assert.deepEqual([apple.info.width, apple.info.height], [180, 180], 'apple-icon.png: size');
if (apple.info.channels === 4) {
  for (let i = 3; i < apple.data.length; i += 4) assert.equal(apple.data[i], 255, 'apple-icon.png: transparent pixel');
} else {
  assert.equal(apple.info.channels, 3, 'apple-icon.png: unexpected channel count');
}

// object-cover crops the centre: from a tall desktop card (~1:2) to the widest phone card (~3.5:1).
// The whole tower must survive every one; the palms and sun may reach past the narrowest.
for (const ratio of [0.5, 1, 16 / 9, 3, 3.5]) {
  const { width, height, scale, centerX, centerY } = PLACEHOLDER;
  const w = Math.min(width, height * ratio) / scale / 2;
  const h = Math.min(height, width / ratio) / scale / 2;
  assert.ok(
    TOWER.x0 >= centerX - w && TOWER.x1 <= centerX + w && TOWER.y0 >= centerY - h && TOWER.y1 <= centerY + h,
    `event-placeholder.png: tower cut off by a centered ${ratio.toFixed(2)}:1 crop`,
  );
}

console.log(`brand icons written and checked: ${Object.keys(outputs).join(', ')}`);
