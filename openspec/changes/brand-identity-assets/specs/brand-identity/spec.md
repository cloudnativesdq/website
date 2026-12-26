# Spec Delta

## Purpose

Defines the Cloud Native Santo Domingo logo, its approved variants, where the site shows them, and the color rules that keep the brand distinct from CNCF and Dominican national symbols.

## ADDED Requirements

### Requirement: Logo source
The site SHALL read its logo SVGs from the `_ds/style-guide` submodule (`assets/logo/`), pinned to a commit on that repository's `main`, and SHALL NOT keep SVG copies. The logo is the round seal with the Torre del Homenaje and a small palm on each side, its horizontal version, and its icon, which shows the tower without palms, approved on 2026-12-26. No surface SHALL redraw, recolor, stretch or rotate it. Every raster logo SHALL be generated from those files or from the kit's square icon.

#### Scenario: One source
- **WHEN** a reviewer lists the SVG files tracked in this repository
- **THEN** none is a community logo, and the navbar, footer, SVG favicon and Open Graph images load theirs from `_ds/style-guide/assets/logo/`

#### Scenario: Rasters trace back to the source
- **WHEN** the kit and icon generation commands run after the submodule is bumped
- **THEN** every brand PNG and the ICO are rewritten with no manual editing step

#### Scenario: Earlier logo gone
- **WHEN** a client fetches `/brand/mark.svg`, `/brand/mark-mono.svg` or `/brand/icon.svg`
- **THEN** the response status is 404

### Requirement: Small-size icon
Favicons, app icons and any other place that shows the logo under 60px SHALL use the kit's icon, not the seal, whose lettering blurs at those sizes. The color icon SHALL NOT sit on turquoise, except in the kit's own full-bleed square icon.

#### Scenario: Favicon reads at 16px
- **WHEN** the favicon is rendered at 16x16
- **THEN** it is generated from `icon.svg` and the tower and the wave are distinguishable

### Requirement: Published brand kit
The repository's `brand-kit/` folder SHALL hold PNG versions of the logos (seal, horizontal and icon, each in color, gray, black, white and blue), a pointer to their SVG files in the style guide, and copies of the kit's profile pictures, post and slide templates, pictures and Clarity City fonts with their license, and a README listing the kit's six colors, typeface and logo rules.

#### Scenario: Kit contents
- **WHEN** a reviewer opens `brand-kit/`
- **THEN** it holds the fifteen logo variants, the README names Clarity City and the colors `#0086ff`, `#000000`, `#ffffff`, `#93eaff`, `#d62293` and `#e5e5e5`, and no file shows an earlier logo

### Requirement: Logo in navbar and footer
The navbar and the footer SHALL show the horizontal logo at its original proportions. It SHALL link to `/` and expose the accessible name "Cloud Native Santo Domingo".

#### Scenario: Navbar shows the logo
- **WHEN** any page loads
- **THEN** the navbar's home link contains the horizontal logo

#### Scenario: Footer shows the logo
- **WHEN** any page is scrolled to the footer
- **THEN** the footer's home link contains the horizontal logo

#### Scenario: Narrow viewport
- **WHEN** the page is viewed at 360px wide
- **THEN** the navbar logo causes no horizontal page scroll

#### Scenario: Screen reader
- **WHEN** a screen reader reads the navbar home link
- **THEN** it announces "Cloud Native Santo Domingo" once

### Requirement: Community name usage
Every visible surface (logo, footer copyright, email sender name, page titles) SHALL use the name "Cloud Native Santo Domingo". The short form "Cloud Native SDQ" (or "CN SDQ" where at most 12 characters fit) SHALL appear only where a short name is required, such as the manifest `short_name` or a schema.org `alternateName`. No variant such as "CNCD SDQ" SHALL appear.

#### Scenario: Footer copyright
- **WHEN** any page's footer renders
- **THEN** the copyright line reads "© <year> Cloud Native Santo Domingo"

#### Scenario: Contact email sender
- **WHEN** the contact form sends an email
- **THEN** the sender display name is "Cloud Native Santo Domingo"

#### Scenario: No stray variants
- **WHEN** a reviewer searches `src/` for "CNCD"
- **THEN** there are no matches

### Requirement: Event image placeholder
When an event has no image or its image fails to load, the event card SHALL show a placeholder with the scene from the horizontal logo (sun, tower, palms and waves on `#0086ff`) in which the whole tower is visible at any card size. Organizer avatars without a photo SHALL show the logo icon.

#### Scenario: Wide mobile card
- **WHEN** an event card without an image renders full width on a 412px-wide viewport
- **THEN** the whole tower and both palms are visible above the waves

#### Scenario: Broken image URL
- **WHEN** an event image URL returns 404
- **THEN** the card switches to the placeholder

### Requirement: Branded 404 and error pages
The not-found page and the route error page SHALL render inside the same navbar and footer as other pages, with Spanish copy (English when the visitor chose English), a link back to `/`, and no console error logged for a not-found visit. The route error page SHALL offer a retry action.

#### Scenario: Unknown URL
- **WHEN** a visitor opens `/no-existe`
- **THEN** the response is 404, the page shows the navbar logo, a Spanish "page not found" message and a link to `/`, and the browser console has no error from the site

#### Scenario: Render error
- **WHEN** a page throws during rendering
- **THEN** the error page shows the navbar, a Spanish message and a "Reintentar" button that re-renders the route

### Requirement: Skip to content
Every page SHALL start with a keyboard-focusable "Saltar al contenido" link that becomes visible on focus and moves focus to the main content.

#### Scenario: Keyboard user
- **WHEN** a keyboard user presses Tab once on any page
- **THEN** the skip link is visible and focused, and pressing Enter moves focus to the page's `<main>`

### Requirement: Protected symbols excluded
No brand asset SHALL contain CNCF or Kubernetes marks, the Dominican flag's cross or quarters, the coat of arms, or the island outline.

#### Scenario: Asset review
- **WHEN** a reviewer inspects the logo files, `brand-kit/` and every generated icon
- **THEN** none of them contains any of the listed symbols

### Requirement: Accent tokens meet contrast floor
Text on the accent color SHALL have a contrast ratio of at least 4.5:1 in both themes. The dark theme `--text-on-accent` SHALL be `#04202f` on accent `#0ea8e6`. The light theme `--accent` SHALL be `#0369a1` with white text, and the light `--accent-hover` SHALL differ from `--accent`. The site stylesheet and the design-system tokens SHALL hold the same values.

#### Scenario: Dark theme primary button
- **WHEN** a primary button renders in the dark theme
- **THEN** its label color is `#04202f` on `#0ea8e6` (6.20:1)

#### Scenario: Light theme primary button
- **WHEN** a primary button renders in the light theme
- **THEN** its background is `#0369a1` and its white label measures 5.93:1

#### Scenario: Light hover stays visible
- **WHEN** a primary button is hovered in the light theme
- **THEN** its background changes to a color other than `#0369a1`

#### Scenario: Tokens stay in sync
- **WHEN** a reviewer compares `src/app/globals.css` with `_ds/style-guide/tokens/colors.css`
- **THEN** both resolve the accent and on-accent tokens to the same hex values in each theme
