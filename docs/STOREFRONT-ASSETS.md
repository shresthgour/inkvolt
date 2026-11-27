# INKVOLT asset provenance

All storefront brand marks, web fonts, and sample product images tracked in this repository are
documented below.

| Application files | Source and placement |
|---|---|
| `public/brand/Transparent Long Strip logo.png`, `Transparent Long Strip logo reverse.png`, `Transparent square logo.png` | INKVOLT storefront header, footer and compact monogram marks used by `src/components/brand/logo.tsx`. |
| `src/app/icon.png`, `src/app/apple-icon.png` | INKVOLT browser and Apple touch icons. |
| `src/app/web-fonts/` | Local Instrument Sans, Special Gothic Expanded One and IBM Plex Mono web fonts with their upstream SIL OFL notices. Print-output fonts remain in `public/fonts/`. |

Product photos live under `public/storefront/photos/` and are labelled as sample imagery in the
storefront. The gallery uses the print-engine image routes and sample labels.

## Storefront photography

- Homepage hero uses a graphite workbench composition with separate mobile and desktop crops.
- Labels and Stickers uses a cobalt and orange die-cut still life. Race and Event Numbers uses
  graphic-led card art and editorial division/configurator crops.
- MTB Boards shows a three-hole board with number 28. Stamps shows a self-inking body and a red
  sample impression. Trophies shows a brushed award plate. Laser-Cut Work shows a clear acrylic sign
  with standoffs.
- Tile, standard, wide and race mobile WebPs are authored to the frame proportions. Only the hero
  requests high fetch priority.
- Samples show representative forms and configurations; gallery images remain print-engine
  demonstrations.
