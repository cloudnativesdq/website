// Copies the approved templates, pictures and fonts from a local clone of cloudnativesdq/brand-kit
// (private) into brand-kit/, and renders the style-guide submodule's logo SVGs as PNG in brand-kit/logo/.
// Run `pnpm brand:kit [path to the clone]` (default ../brand-kit) after the kit changes, then `pnpm brand:icons`.
import { cp, mkdir, readdir, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const KIT = resolve(process.argv[2] ?? join(ROOT, '../brand-kit'));
const PACKAGE = join(KIT, 'open-design/cloud-native-sdq');
const LOGOS = join(ROOT, '_ds/style-guide/assets/logo');
const OUT = join(ROOT, 'brand-kit');

const COPIES = [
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

// Stop before deleting anything if the clone or the submodule is missing.
await readdir(PACKAGE);
const logos = (await readdir(LOGOS)).filter((f) => f.endsWith('.svg'));
for (const dir of ['logo', 'fonts', 'pictures', 'slides', 'social']) await rm(join(OUT, dir), { recursive: true, force: true });
for (const [from, to] of COPIES) {
  // mockups/build holds the kit's own scripts, not pictures.
  await cp(from, join(OUT, to), { recursive: true, filter: (src) => src !== join(KIT, 'mockups/build') });
}

await mkdir(join(OUT, 'logo'), { recursive: true });
for (const file of logos) {
  const width = file.startsWith('horizontal') ? 1880 : 1024;
  await sharp(join(LOGOS, file), { density: 300 }).resize({ width }).png().toFile(join(OUT, 'logo', file.replace(/svg$/, 'png')));
}

console.log('Wrote brand-kit/');
