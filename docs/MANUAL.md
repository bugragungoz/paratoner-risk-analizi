# User manual

[Türkçe](KILAVUZ.md) · [README](../README.en.md)

## First project

1. In the left panel enter Nk (thunderstorm days per year) and ΔT (ESE efficiency). Both are required; with
   missing or non-standard input the program does not calculate.
2. Find the site with the box at the top left of the map, by address, place or coordinates.
3. **Draw the first structure** adds the ground level and starts drawing. Click the corners, then pick the height
   and coefficients C1-C5 in the form.
4. Choose **Add air terminal**, click the map and enter the mast height. A protected structure is green, the
   exposed part is red.
5. **Detailed calculation** shows formulas and intermediate values, **Report** makes the Word or PDF document.

Ctrl+K finds every command and setting; F1 lists the keyboard shortcuts. A deleted item comes back with "Undo" in
the notice or Ctrl+Z. Coefficients of recurring structure types are kept in Settings › C profiles.

## Map key

Without a key the program uses OpenStreetMap. For Google or Esri satellite imagery enter your own key in Settings ›
Map services; the step-by-step guide is there. Fees and terms are the provider's.

## Calculation method

| Quantity | Relation |
|---|---|
| Equivalent collection area | Ae = L·W + 6H(L+W) + 9πH²; for a polygon A + 3H·P + 9πH² |
| Ground flash density | Ng = 0.04 · Td^1.25 (Td: thunderstorm days per year) |
| Expected frequency | Nd = Ae · Ng · C1 · 10⁻⁶ |
| Tolerable frequency | Nc = 5.5 · 10⁻³ / (C2 · C3 · C4 · C5) |
| Required efficiency | E = 1 − Nc / Nd |
| Protection level | E > 0.98: I with additional measures · > 0.95: I · > 0.90: II · > 0.80: III · otherwise: IV |
| Protection radius | Rp is read from the manufacturer table (ΔT = 15/30/45/60 µs) with linear interpolation between rows. Cross-check: √(2rh − h² + ΔL(2r + ΔL)), r = 20/30/45/60 m |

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

## Working with AutoCAD (DWG)

The program does not read DWG; the drawing comes in as DXF and the air terminals go back through the
same DXF. Use AutoCAD's **Paste to Original Coordinates** (`PASTEORIG`) in both directions; a plain
Ctrl+V shifts the coordinates.

1. In the DWG, copy the part you need, paste it with `PASTEORIG` into a new drawing set to the same
   units as the original, and save it as AutoCAD 2018 DXF.
2. In the program, open it with Import and export › Add DXF underlay (the menu
   opens from the program name) (the unit is taken as metre), fit it onto the
   satellite image with fine adjustment and lock its position. Draw the structures and air terminals
   over the underlay.
3. Import and export › Write air terminals to the underlay DXF: a copy with the air terminals on the PT_PARATONER
   layer is saved next to the original; nothing in the plan changes.
4. In AutoCAD, copy this layer and paste it into the original DWG with `PASTEORIG`.

## Keşif

Keşif records ground levels and air terminal points with their position accuracy. Share the survey as KML and open
it in the program with Import and export › Import KML / KMZ.

## Updates

At start the program asks github.com whether there is a new version. If there is, the status bar says so and it is
downloaded from Settings › About. **Close and update** closes the program, Windows asks for permission to install
and the new version opens. The question can be turned off in the same place.

## Privacy

No account, no telemetry. Projects stay on your computer and map keys in Windows Credential Manager. The program
connects only to the selected map provider and to github.com for updates. Details:
[SECURITY.md](../SECURITY.md).
