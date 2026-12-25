> [!WARNING]
> This page describes a version that is not released yet. The new window and the in-app update have not been
> tested on Windows. The latest download is 1.11.0; its calculation is the same, its interface is older.

<p align="center"><img src="src-tauri/icons/icon.png" width="96" alt="Paratoner Risk Analizi logo"></p>
<h1 align="center">Paratoner Risk Analizi</h1>
<p align="center"><b>Calculates and reports lightning protection with ESE air terminals, on a map.</b></p>
<p align="center"><a href="README.md">Türkçe</a> | <b>English</b></p>
<p align="center"><a href="https://github.com/bugragungoz/paratoner-risk-analizi/releases/latest"><b>Download</b></a> · <a href="docs/MANUAL.md">User manual</a> · <a href="CHANGELOG.md">Changes (Turkish)</a></p>

![Main window (1.11.0, Turkish interface): a poultry farm with 12 structures, 4 air terminals and protection circles](docs/gorseller/ana-ekran.jpg)

You draw the site on a map; the program finds the protection level of every structure with an NF C 17-102 based
risk assessment and checks whether the air terminals cover the whole structure. It runs on Windows; the
calculation needs no internet, the map does. It is a calculation aid; the engineer who signs the design verifies
the results.

## Features

- **Drawing on the map:** structures are polygons, air terminals are points; ground levels and the plot boundary are defined.
- **Risk assessment:** coefficients C1-C5 are picked from the table values and the required protection level is calculated.
- **Protection check:** the exposed part is red on the map; combined protection by several terminals is calculated too.
- **Calculation breakdown:** every step is shown with its formula, values and result, so it can be checked by hand.
- **Report:** Word and PDF, in Turkish or English; input tables, method and a map figure to scale.
- **Satellite imagery:** with your own Google or Esri key; OpenStreetMap without one.
- **AutoCAD:** a site plan opens as a DXF underlay, and air terminals are written back to DXF in the same coordinates.
- **Google Earth:** structures and air terminals are imported and exported as KML / KMZ.
- **Keşif:** the Android app collects ground levels and air terminal points on site.

![Four exposed structures are red; after a new air terminal is added they all turn green and the calculation breakdown opens](docs/demo-air-terminal.gif)

| Structure and risk coefficients | Detailed calculation |
|---|---|
| ![Structure window: height, ground level and coefficients C1-C5](docs/screenshot-structure.png) | ![Detailed calculation: formulas, substituted values and distances to the air terminals](docs/screenshot-calculation.png) |

## Installation

1. Download `Paratoner-Risk-Analizi-<version>-x64.msi` from the [latest release](https://github.com/bugragungoz/paratoner-risk-analizi/releases/latest) (Windows 10/11, 64-bit).
2. Run it. The package is not code-signed; if SmartScreen asks, choose **More info**, then **Run anyway**.
3. It installs over 1.10 or later and keeps projects and settings. If 1.9 is installed, uninstall it first.
4. For Keşif, open `Kesif-<version>-arm64.apk` from the same page on the phone (Android 7 or later) and allow
   installing unknown apps.

## How it was made

Written with Tauri, Rust, React, TypeScript and Leaflet. The protection radius was compared with the relations of
NF C 17-102 (September 2011) and with manufacturer tables; the limits of the method are in the
[manual](docs/MANUAL.md#limits-and-assumptions). The idea, calculation flow and design are Buğra Güngöz's; the
code was written with AI: coded with Opus 5.5, developed with Fable 5.2. Thanks to the OpenStreetMap
contributors for the map data and to the authors of the [open source components](docs/UCUNCU_TARAF_LISANSLARI.md).

## License

[GPL-3.0-or-later](LICENSE), Copyright (C) 2026 Buğra Güngöz; additional terms and the disclaimer are in [NOTICE.md](NOTICE.md).
