<p align="center"><img src="docs/gorseller/afis-en.png" alt="Lightning Risk Analysis: lightning protection, on the map." width="720"></p>

# Paratoner Risk Analizi (Lightning Risk Analysis)

[![CI](https://github.com/bugragungoz/paratoner-risk-analizi/actions/workflows/ci.yml/badge.svg)](https://github.com/bugragungoz/paratoner-risk-analizi/actions/workflows/ci.yml)
[![License: GPL-3.0-or-later](https://img.shields.io/badge/license-GPL--3.0--or--later-3ddc84)](LICENSE)
![Platform: Windows and Android](https://img.shields.io/badge/platform-Windows%2010%2F11%20%C2%B7%20Android-131110)

A Windows desktop app for electrical engineers who design lightning protection with early streamer
emission (ESE) air terminals. You draw the site on a map; the app runs an NF C 17-102 based risk
assessment, finds the required protection level of every structure, checks with each terminal's
protection radius whether the whole structure is covered, and writes a Word or PDF report. The
interface and reports are in English or Turkish. On site, the Android app Keşif records ground
levels and air terminal positions, which are imported into the desktop app as KML.

[Türkçe](README.md) · [Changelog (TR)](CHANGELOG.md) · [Security](SECURITY.md) · [License and notices](NOTICE.md) · [Download](https://github.com/bugragungoz/paratoner-risk-analizi/releases/latest)

![Main screen, dark theme: structures, air terminals and reference circles on a sample site](docs/gorseller/ana-ekran.jpg)

*Sample site (Turkish interface): 12 structures and 4 air terminals, with reference circles for h = 2 m and h = 5 m, the protection state of every structure, and a summary in the status bar.*

## Features

- **Draw on the map.** Structures are placed as polygons and air terminals as points; ground
  levels, roof-mounted terminals and the plot boundary are defined.
- **Risk assessment.** The required protection level is calculated for every structure.
  Coefficients C1-C5 are picked only from the table values; coefficient profiles can be saved for
  recurring structure types.
- **Protection check.** The farthest point of every structure is compared with the terminal's
  protection radius; combined protection by several terminals is calculated separately. The result
  is shown on the map in green and red.
- **Calculation breakdown.** Every structure's calculation is shown step by step with the formula,
  the substituted values and the result, so it can be checked by hand.
- **Report.** Word and PDF: input tables, method and assumptions, per-structure assessment, scaled
  map figure.
- **Maps.** Google and Esri satellite imagery with the user's own key, OpenStreetMap without one;
  official services only. A site plan opens as a DXF underlay; with TUREF coordinates it falls
  into place, otherwise it is moved and rotated onto the satellite image.
- **Export and import.** Google Earth (KML / KMZ); structures and air terminals are read from KML.
  Air terminals are written into the underlay DXF in the drawing's own coordinates and pasted into
  the original drawing in AutoCAD.
- **Field app.** The Android app Keşif records ground levels and air terminal points on site with
  their position accuracy; a survey is shared as KML and imported into the desktop app.

With missing or non-standard input the app does not calculate and says so.

| Structure and risk coefficients | Air terminal |
|---|---|
| ![Edit structure: dimensions, coefficients C1-C5 and required level](docs/gorseller/yapi-duzenle.jpg) | ![Edit air terminal: ground level, mast height and reference circles](docs/gorseller/paratoner-duzenle.jpg) |

![Detailed calculation and breakdown](docs/gorseller/hesap-tablosu.jpg)

## Installation

### Windows

1. Download `Paratoner-Risk-Analizi-<version>-x64.msi` from [Releases](https://github.com/bugragungoz/paratoner-risk-analizi/releases/latest) (Windows 10/11, 64-bit).
2. Run it. The installer is not code-signed; if Windows SmartScreen asks: **More info** >
   **Run anyway**.
3. Install over 1.10 or later; projects and settings are kept. If 1.9 is installed, uninstall it first
   in Windows Settings > Apps.
4. For satellite imagery, enter your own Google or Esri key in the app's settings under map services.
   Without a key the app uses OpenStreetMap.

### Keşif (Android)

1. Download `Kesif-<version>-arm64.apk` from the same page to the phone (Android 7 or later, 64-bit).
2. Open the file. The APK is installed outside Google Play, so the phone asks for permission to install
   unknown apps.

## Method and AutoCAD

<details>
<summary><b>Calculation method</b></summary>

| Quantity | Relation |
|---|---|
| Equivalent collection area | Ae = L·W + 6H(L+W) + 9πH²; for a polygon A + 3H·P + 9πH² |
| Ground flash density | Ng = 0.04 · Td^1.25 (Td: thunderstorm days per year) |
| Expected frequency | Nd = Ae · Ng · C1 · 10⁻⁶ |
| Tolerable frequency | Nc = 5.5 · 10⁻³ / (C2 · C3 · C4 · C5) |
| Required efficiency | E = 1 − Nc / Nd |
| Protection level | E > 0.98: I with additional measures · > 0.95: I · > 0.90: II · > 0.80: III · otherwise: IV |
| Protection radius | Rp is read from the manufacturer table (ΔT = 15/30/45/60 µs) with linear interpolation between rows. Cross-check: √(2rh − h² + ΔL(2r + ΔL)), r = 20/30/45/60 m |

</details>

<details>
<summary><b>Working with AutoCAD (DWG)</b></summary>

The program does not read DWG; the drawing comes in as DXF and the air terminals go back through the
same DXF. Use AutoCAD's **Paste to Original Coordinates** (`PASTEORIG`) in both directions; a plain
Ctrl+V shifts the coordinates.

1. In the DWG, copy the part you need, paste it with `PASTEORIG` into a new drawing set to the same
   units as the original, and save it as AutoCAD 2018 DXF.
2. In the program, open it with File › Add DXF underlay (the unit is taken as metre), fit it onto the
   satellite image with fine adjustment and lock its position. Draw the structures and air terminals
   over the underlay.
3. File › Write air terminals to the underlay DXF: a copy with the air terminals on the PT_PARATONER
   layer is saved next to the original; nothing in the plan changes.
4. In AutoCAD, copy this layer and paste it into the original DWG with `PASTEORIG`.

</details>

## Limits and assumptions

- **Method.** The risk assessment is the simplified method (Nd, Nc, E). The risk-component method
  of EN 62305-2 is out of scope.
- **Edition of the standard.** The protection radius follows the September 2011 edition of
  NF C 17-102. The simplified risk method is not in the text of that edition; its Annex A gives a
  risk-component method and suggests Ng ≈ 0.1 · Td. The app's Ng = 0.04 · Td^1.25 gives a lower Ng
  for Td ≤ 39. Follow the method required by the authority that receives the report.
- **Protection radius.** Rp is read from the table; table values are rounded to whole metres. The
  terminal tip must be at least 2 m and at most 60 m above the surface it protects; a terminal
  outside this range never counts as protecting the structure.
- **Geometry.** A structure is treated as a flat-roofed prism; antennas, chimneys and similar items
  must be included in the structure height. The check is in plan view (GRS80 ellipsoid, local
  Transverse Mercator plane of the structure); taller obstacles between a terminal and a structure
  are ignored.
- **Field positions.** A phone position can be off by a few metres in the open and by more inside
  or next to buildings; the accuracy (±m) of every point is kept in the file. Air terminal
  positions from Keşif should be checked on the map.
- **Not covered.** Down conductors, earthing, separation distance, equipotential bonding and surge
  protective device selection.

## Development

Needs Node.js 22. The desktop app also needs Rust 1.90 or later and, on Windows, WebView2; Keşif needs the
Android SDK and NDK.

```bash
npm ci               # dependencies
npm run dev          # interface, in the browser
npx tauri dev        # desktop app, live
npx tauri build      # MSI installer (on Windows)
npm run saha:dev     # Keşif interface, in the browser
npm run saha:apk     # Keşif APK

npm run lint
npm run typecheck
npm test
cargo test --manifest-path src-tauri/Cargo.toml   # after npm run build
```

In the browser only OpenStreetMap is available; map keys, autosave and writing air terminals into the
underlay DXF work in the desktop app.

| Folder | Contents |
|---|---|
| `src/core` | Calculation core: risk assessment, protection radius, geometry, report content, KML and DXF. |
| `src/arayuz` | Desktop interface: TypeScript, React, Leaflet. |
| `src/dil` | Turkish and English texts. |
| `src-tauri` | Tauri shell (Rust): files, map tiles, keys. |
| `saha` | The Android app Keşif. |
| `tests` | Unit tests, independent verification and comparison with the previous calculation engine. |

## Privacy

No account, no telemetry. The app connects only to the selected map provider; projects stay on your
computer and map keys in Windows Credential Manager. Details: [SECURITY.md](SECURITY.md).

## License and legal notice

Copyright (C) 2026 Buğra Güngöz. The program, including its concept, design, calculation flow, user
interface and source code, is the original work of its author and is published under the
[GNU General Public License, version 3 or later](LICENSE).

- **Use and distribution.** The program may be freely used (including for commercial work),
  studied, modified and distributed. Distributed copies keep the copyright and author notices.
  Modified versions are distributed under the same license, with their source code, and marked as
  different from the original; the program's name and logo may not be used to promote them.
- **Warranty and liability.** The program is provided "as is", without warranty of any kind. It is
  a calculation aid, not an engineering service, design approval or certificate of conformity. The
  user and the engineer who signs the design are responsible for the results, the report and every
  decision based on them. To the maximum extent permitted by applicable law, the author accepts no
  liability.
- **Third parties.** This is an independent project, not affiliated with AFNOR, any manufacturer of
  air terminals, Google, Esri, Autodesk or OpenStreetMap. It does not contain the text of NF C 17-102. Map
  services are used with the user's own key, under the provider's terms.

By using the program you accept these terms. Full text: [NOTICE.md](NOTICE.md) ·
Component licenses: [docs/UCUNCU_TARAF_LISANSLARI.md](docs/UCUNCU_TARAF_LISANSLARI.md)

---

Coded with Opus 5.5, developed with Fable 5.2.
