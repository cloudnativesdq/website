// Copies the approved brand files from a local clone of cloudnativesdq/brand-kit (private) into
// brand-kit/ and public/brand/, and renders a PNG next to each logo SVG.
// Run `pnpm brand:kit [path to the clone]` (default ../brand-kit) after the kit changes, then `pnpm brand:icons`.
import { cp, mkdir, readdir, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const KIT = resolve(process.argv[2] ?? join(ROOT, '../brand-kit'));
const PACKAGE = join(KIT, 'open-design/cloud-native-sdq');
const OUT = join(ROOT, 'brand-kit');

const COPIES = [
  [join(PACKAGE, 'assets'), 'logo'],
  [join(PACKAGE, 'fonts'), 'fonts'],
  [join(KIT, 'mockups'), 'pictures'],
  [join(KIT, 'slides/fondos'), 'slides/fondos'],
  [join(KIT, 'slides/plantilla.pptx'), 'slides/plantilla.pptx'],
  [join(KIT, 'open-design/out/final/social.html'), 'social/plantillas.html'],
  ...['foto-perfil', 'perfil-linkedin', 'perfil-instagram', 'linkedin-portada'].map((f) => [
    join(KIT, `print/${f}.png`),
    `social/${f}.png`,
  ]),
];

await readdir(join(PACKAGE, 'assets')); // stop before deleting anything if the clone is missing
for (const dir of ['logo', 'fonts', 'pictures', 'slides', 'social']) await rm(join(OUT, dir), { recursive: true, force: true });
for (const [from, to] of COPIES) {
  // mockups/build holds the kit's own scripts, not pictures.
  await cp(from, join(OUT, to), { recursive: true, filter: (src) => src !== join(KIT, 'mockups/build') });
}

for (const file of (await readdir(join(OUT, 'logo'))).filter((f) => f.endsWith('.svg'))) {
  const svg = join(OUT, 'logo', file);
  const width = file.startsWith('horizontal') ? 1880 : 1024;
  await sharp(svg, { density: 300 }).resize({ width }).png().toFile(svg.replace(/svg$/, 'png'));
}

// The two logos the site itself uses.
await mkdir(join(ROOT, 'public/brand'), { recursive: true });
for (const file of ['horizontal.svg', 'icon.svg']) await cp(join(PACKAGE, 'assets', file), join(ROOT, 'public/brand', file));

console.log('Wrote brand-kit/ and public/brand/*.svg');
