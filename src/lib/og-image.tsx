import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import type { ReactElement } from 'react';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// The brand kit's colors: brand-kit/README.md.
const BLACK = '#000000';
const WHITE = '#ffffff';
const BLUE = '#0086ff';
const TURQUOISE = '#93eaff';

const read = (path: string) => readFile(join(process.cwd(), path));
// og-art/ is the kit's LinkedIn event cover (brand-kit/social/plantillas.html, piece 7) with the waves recolored for white.
const [bold, regular, semiBold, logoSvg, sceneSvg, wavesSvg, photoSrc] = await Promise.all([
  read('brand-kit/fonts/ClarityCity-Bold.ttf'),
  read('brand-kit/fonts/ClarityCity-Regular.ttf'),
  read('brand-kit/fonts/ClarityCity-SemiBold.ttf'),
  read('_ds/style-guide/assets/logo/horizontal.svg'),
  read('src/lib/og-art/scene.svg'),
  read('src/lib/og-art/waves.svg'),
  read('public/images/gallery/drive-153gkemtahu2.jpg'),
]);

const fonts = [
  { name: 'Clarity City', data: bold, weight: 700 as const, style: 'normal' as const },
  { name: 'Clarity City', data: regular, weight: 400 as const, style: 'normal' as const },
  { name: 'Clarity City', data: semiBold, weight: 600 as const, style: 'normal' as const },
];

const svgUrl = (svg: Buffer) => `data:image/svg+xml;base64,${svg.toString('base64')}`;
const layer = (svg: Buffer) => <img src={svgUrl(svg)} {...size} alt="" style={{ position: 'absolute', left: 0, top: 0 }} />;

// Crop the photo to the arch, focused on the group's faces.
const PHOTO = { width: 520, height: 590 };
const photo = await (async () => {
  const { width = 0, height = 0 } = await sharp(photoSrc).metadata();
  const scale = Math.max(PHOTO.width / width, PHOTO.height / height);
  const w = Math.round(width * scale);
  const h = Math.round(height * scale);
  const jpeg = await sharp(photoSrc)
    .resize(w, h)
    .extract({
      left: Math.round((w - PHOTO.width) * 0.72),
      top: Math.round((h - PHOTO.height) * 0.3),
      ...PHOTO,
    })
    .jpeg({ quality: 85 })
    .toBuffer();
  return `data:image/jpeg;base64,${jpeg.toString('base64')}`;
})();

// The logo already carries the community name. Its viewBox is 940x300.
const brand = <img src={svgUrl(logoSvg)} width={263} height={84} alt="" />;

const column = (width: number, children: ReactElement[]) => (
  <div
    style={{
      position: 'absolute',
      left: 64,
      top: 52,
      width,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-start',
      color: BLACK,
      fontFamily: 'Clarity City',
    }}
  >
    {children}
  </div>
);

const headline = { fontWeight: 700, fontSize: 56, lineHeight: 1.08, letterSpacing: -1 };

// Sits on the black wave.
const url = (path: string) => (
  <div style={{ position: 'absolute', left: 64, bottom: 24, fontFamily: 'Clarity City', fontWeight: 600, fontSize: 28, color: WHITE }}>
    {`cloudnativesdq.org${path}`}
  </div>
);

async function render(body: ReactElement): Promise<Response> {
  const raw = new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', overflow: 'hidden', background: WHITE }}>
      {body}
    </div>,
    { ...size, fonts },
  );
  const png = await sharp(Buffer.from(await raw.arrayBuffer()))
    // quality 100, not 80: at 80 the flat images drop to so few colors that the brand colors drift.
    .png({ palette: true, quality: 100, effort: 10 })
    .toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'content-type': contentType } });
}

export function renderHomeImage(): Promise<Response> {
  return render(
    <>
      <div
        style={{
          position: 'absolute',
          left: 624,
          top: 40,
          display: 'flex',
          overflow: 'hidden',
          border: `12px solid ${BLACK}`,
          borderRadius: '272px 272px 0 0',
        }}
      >
        <img src={photo} {...PHOTO} alt="" />
      </div>
      {layer(wavesSvg)}
      {column(540, [
        <div key="b" style={{ display: 'flex' }}>{brand}</div>,
        <div key="h" style={{ ...headline, fontSize: 64, display: 'flex', flexDirection: 'column', marginTop: 28 }}>
          <span>La comunidad</span>
          <span style={{ color: BLUE }}>Cloud Native</span>
          <span>de RD</span>
        </div>,
        <div key="p" style={{ fontWeight: 400, fontSize: 26, lineHeight: 1.3, marginTop: 14 }}>
          Meetups, charlas y networking sobre Kubernetes y el ecosistema CNCF.
        </div>,
      ])}
      {url('')}
    </>,
  );
}

export function renderPageImage({ eyebrow, title, path }: { eyebrow: string; title: string; path: string }): Promise<Response> {
  return render(
    <>
      {layer(sceneSvg)}
      {layer(wavesSvg)}
      {column(540, [
        <div key="b" style={{ display: 'flex' }}>{brand}</div>,
        <div
          key="e"
          style={{ marginTop: 32, padding: '8px 16px', background: TURQUOISE, fontWeight: 600, fontSize: 24, letterSpacing: 1.5, textTransform: 'uppercase' }}
        >
          {eyebrow}
        </div>,
        // Bind one- and two-letter words to the next word so none ends a line ("meetups y / charlas").
        <div key="t" style={{ ...headline, marginTop: 16 }}>{title.replace(/(?<=^|\s)(\S{1,2}) /g, '$1\u00a0')}</div>,
      ])}
      {url(path)}
    </>,
  );
}
