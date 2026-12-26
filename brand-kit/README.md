# Brand kit

Logos, profile pictures, post templates and slide templates for Cloud Native Santo Domingo, in the CNCF colors
and typeface. The logo is the round seal with the Torre del Homenaje and a small palm on each side, approved on 2026-12-26. The icon keeps the tower alone.

The logos come from the `_ds/style-guide` submodule. The rest are copies, and their source is the `cloudnativesdq/brand-kit` repository (private), which also holds the full
design rules, print files and editable merch. Do not edit the copies: change the source, then run
`pnpm brand:kit <path to its clone>` and `pnpm brand:icons`. This README is the only file written by hand.

## logo/

PNG versions. The vector files are in the design system, [`assets/logo/`](https://github.com/cloudnativesdq/style-guide/tree/main/assets/logo)
(`_ds/style-guide/assets/logo/` in a clone of this repo). Use those when you can: their text is outlined, so no font is needed.

| File | Use |
|---|---|
| `seal` | Main logo. Works on white, black, blue and turquoise. |
| `horizontal` | Wide spaces: website header, slides, sponsor walls. |
| `icon` | Under 60 px, favicon, app icon, embroidery. Not on turquoise: use `icon-black` there. |
| `-black`, `-white`, `-blue` | One-ink versions of the three. |
| `-gray` | The three without color. |

## social/

| File | Use |
|---|---|
| `perfil-linkedin.png`, `perfil-instagram.png` | Profile pictures, 1200x1200. White corners for LinkedIn, black for Instagram. |
| `foto-perfil.png` | Square icon, 2160x2160. |
| `linkedin-portada.png` | LinkedIn cover, 2256x382. |
| `plantillas.html` | Editable post templates. Text in brackets is a placeholder. |

## slides/

- `plantilla.pptx`: 16:9 template with eleven layouts. Opens in PowerPoint, Keynote and Google Slides. Duplicate a sample slide to add one.
- `fondos/`: the slide backgrounds, 1920x1080.

## pictures/

How the kit looks on merch, roll-ups, signs, stickers and posts. `merch.jpg`, `gorra-taza-laptop.jpg` and
`rollup-mesa.jpg` are digital mockups, not photos of finished products.

## fonts/

Clarity City, the CNCF typeface, under the SIL Open Font License: Bold for headings, Regular and SemiBold for body.
Install it before editing the slide template, or PowerPoint will substitute another font.

## Colors

| Name | Hex | Use |
|---|---|---|
| Blue | `#0086ff` | Sea, backgrounds, large shapes |
| Black | `#000000` | Text, tower, backgrounds, fabric |
| White | `#ffffff` | Backgrounds, waves, text on black |
| Turquoise | `#93eaff` | Sun, backgrounds, highlighted text on black |
| Pink | `#d62293` | Small details only |
| Stone | `#e5e5e5` | Quiet backgrounds, borders |

The website's pages keep their own colors and fonts for now (`_ds/style-guide`). Its share images, browser theme color and
web app manifest use the kit's.

## Rules

- Never redraw, recolor, stretch or rotate the logo.
- Leave clear space around the seal equal to the width of its ring.
- Text is black on white, turquoise and blue, and white or turquoise on black.
- Never use CNCF, KCD or Kubernetes logos, the coat of arms or the island outline in our own pieces.
