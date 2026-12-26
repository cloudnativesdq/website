# Spec Delta

## Purpose

Defines the branded image each public route publishes for link previews, so a shared link shows the community's identity and the page it opens, within the size limits of messaging apps.

## ADDED Requirements

### Requirement: Every route publishes its own preview image
Each of `/`, `/events`, `/team`, `/gallery`, `/programs`, `/resources`, `/map`, `/start-a-chapter` and `/contact` SHALL publish `og:image`, `og:image:width` 1200, `og:image:height` 630, `og:image:type` `image/png` and a non-empty `og:image:alt`, plus a `twitter:image` with the same URL. Each route's image SHALL be distinct from every other route's.

#### Scenario: Inner route has its own image
- **WHEN** the HTML of `/team` is fetched
- **THEN** its `og:image` URL belongs to the team route and differs from the home `og:image` URL

#### Scenario: Twitter image matches
- **WHEN** the HTML of any listed route is fetched
- **THEN** `twitter:image` equals `og:image`

### Requirement: Image format and weight
Every preview image SHALL be a PNG of exactly 1200x630 pixels and SHALL be smaller than 300KB.

#### Scenario: Under WhatsApp limit
- **WHEN** a client downloads the `og:image` of any listed route
- **THEN** the body is a 1200x630 PNG of fewer than 307200 bytes

### Requirement: Home preview content
The home image SHALL show, on a white background, the horizontal logo, the headline "La comunidad Cloud Native de RD" with "Cloud Native" in blue `#0086ff`, a short description and `cloudnativesdq.org`; the right side SHALL show the consented community photo inside a black-edged arch. Its alt text SHALL describe the community in Spanish.

#### Scenario: Home layout
- **WHEN** a reviewer opens the home preview image
- **THEN** the logo, headline and description are on the left over white, and the community photo is in the arch on the right

### Requirement: Home headline has no orphan word
No line of the rendered home headline SHALL contain only one word.

#### Scenario: Last line
- **WHEN** a reviewer opens the home preview image
- **THEN** "RD" shares its line with at least one other word

### Requirement: Inner page preview content
Each inner route image SHALL show the horizontal logo once, an uppercase eyebrow on turquoise naming the section, the page title in Spanish and the page URL without protocol (for example `cloudnativesdq.org/events`), on a white background, with the kit's tower and palm in front of a turquoise sun on the right. The title SHALL NOT touch the artwork.

#### Scenario: Events image
- **WHEN** a reviewer opens the `/events` preview image
- **THEN** it shows the eyebrow "EVENTOS", the title "Próximos meetups y charlas" and `cloudnativesdq.org/events`

### Requirement: Kit colors and typeface
Every preview image SHALL use only the kit's colors (`#0086ff`, `#000000`, `#ffffff`, `#93eaff`, `#d62293`, `#e5e5e5`) outside the photo, without gradients, and SHALL set its text in Clarity City, read from `brand-kit/fonts/`. The lettering inside the logo is part of the logo file and is exempt.

#### Scenario: Colors
- **WHEN** a reviewer samples the flat areas of any preview image
- **THEN** each one is a kit color, and none is the site's navy or cyan

### Requirement: Wave band
Every preview image SHALL end with a blue wave over a black wave across its full width, with the page URL in white on the black.

#### Scenario: Bottom band
- **WHEN** a reviewer opens any preview image
- **THEN** the blue and black waves cross the bottom edge to edge, and the URL is readable on the black

### Requirement: Brand constraints
Preview images SHALL NOT contain CNCF or Kubernetes marks, the Dominican flag's cross or quarters, the coat of arms or the island outline.

#### Scenario: Asset review
- **WHEN** a reviewer inspects all nine images
- **THEN** none contains any listed symbol

### Requirement: Static default image retired
The site SHALL NOT serve `/og-image.jpg`, and no metadata SHALL reference it.

#### Scenario: Old URL gone
- **WHEN** a client fetches `/og-image.jpg`
- **THEN** the response status is 404
