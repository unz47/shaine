# Changelog

## 0.5.0

- Twelve new press effects: bloom, shatter, swirl, chroma, moire, kaleido, slice, burst, topo, bauhaus, melt, lens. Every bundled shader now uses one of them, except confetti, which has its own
- Their colors are derived from the component's own color
- `dent`, `ripple` and `click` are still there for quieter components. The default for shaders without `@press` is now `chroma`

## 0.4.0

- Press feel for every shader, your own included: `@press dent | ripple | click | none` in the header, or `shaine-press` on a component. The texture bends around the pressed point and springs back
- Presses of their own: glass cracks, hex and pixel send out a ring, equalizer jumps, circuit and magnet pulse, neon surges, stars and snow react
- Pressing a button inside a card no longer presses the card
- Fixed: some shaders used `pow` with a negative base, which is undefined on some GPUs

## 0.3.0

- 34 new shaders, 50 in total: blueprint, bubbles, cascade, circuit, confetti, equalizer, foil, glitch, hatch, hex, knit, leather, liquid, magnet, marble, maze, petals, plaid, prism, radar, rain, sand, scallop, shimmer, smoke, snow, spotlight, stars, storm, stripes, velvet, vinyl, watercolor, wood
- Import single shaders by name: `import { silk } from "@unz47/shaine/shaders"`
- A shader is compiled when it is first drawn, so registering all of them no longer slows the page start

## 0.2.0

- `@state name selector`: states of your own, eased like the built-in ones
- Ten new shaders: brushed, ember, frost, glass, holo, honey, lava, neon, pixel, silk
- Fixed: `@param` without a description swallowed the next line
- Fixed: parameters added to a component later were ignored until the next redraw
- The AI guide now covers motif size, strength at rest and loading shapes

## 0.1.1

- First public release
