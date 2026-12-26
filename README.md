# Canada Post Flat Rate Finder

A lightweight offline calculator for **Canada (CA)** that checks parcel dimensions (cm) and weight (kg) against Canada Post Prepaid Flat Rate Boxes (**XS**, **S**, **M**, **L**; max **5 kg**) and compares them against **Regular Parcel™** (`÷ 6,000 cm³/kg`) and **Expedited / Xpresspost™ / Priority™** (`÷ 5,000 cm³/kg`) volumetric weight locally in your browser.

> **Reference only (Beta):** All calculations run 100% locally with zero uploads. Reference prices (CAD pre-tax, 2025/2026 specs) and box dimensions are estimates only and not official Canada Post quotes or legal/tax advice. Always verify current tariffs, provincial taxes (GST/HST/PST), and box availability at [canadapost-postescanada.ca](https://www.canadapost-postescanada.ca).

## Features

- **Orientation-independent fit check** across XS (`22.5 × 15.5 × 7.62 cm`), S (`32 × 24 × 8 cm`), M (`37.9 × 26 × 12 cm`), and L (`40.3 × 29.8 × 18.7 cm`) Flat Rate boxes, with tight-clearance (`< 0.5 cm`) and `5.0 kg` weight warnings.
- **Volumetric vs actual weight comparison** with automatic rounding up to the nearest `0.5 kg` billing step and standard parcel oversize alerts (`> 200 cm` side, `> 300 cm` length + girth, or `> 30 kg`).
- **Shareable URL hash** (`#l=...&w=...&h=...&kg=...`) for local parcel presets without sending user input to any server.
- **Canadian English (`en`) & Canadian French (`fr`)** UI for Beta (`v001 · Beta`); public directory metadata includes all 18 languages.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/ca-post-box/`. The request excludes URL parameters, fragments, and parcel inputs. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy; use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`).

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

Public directory: [TaiOne Web Apps](https://peterkuo.github.io/webApps/)

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
