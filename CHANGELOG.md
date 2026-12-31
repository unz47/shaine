# Changelog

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
