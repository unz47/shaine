# Shaine

*shader + shine*

[![CI](https://github.com/unz47/shaine/actions/workflows/ci.yml/badge.svg)](https://github.com/unz47/shaine/actions/workflows/ci.yml)

**Put a GLSL shader on any UI component, from any UI library, with one attribute.**

![One shader on Angular Material, Ant Design and MUI](docs/shaine.gif)

```html
<button mat-flat-button shaine="ink">Save</button>
```

[Website](https://unz47.github.io/shaine/) · [Live demo](https://unz47.github.io/shaine/play/) · [Guide for AI agents](AI_GUIDE.md) · [日本語](README.ja.md)

> Experimental (0.x). Tested in Chromium only so far. Safari and Firefox reports are very welcome.

## Why

- **Works with the library you have.** Shaine finds the painted surface of a component by itself, also inside open shadow roots.
- **States are inputs.** Hover, focus, press, loading, error and disabled reach every shader under the same names.
- **Made for AI-written UI.** One file per shader, one short guide, and compile errors with line numbers so an agent can fix its own work.
- **Text stays readable.** Colors are corrected towards 4.5:1 contrast with the text.
- **Light on the page.** One WebGL context for everything, and no drawing while nothing moves.

## Quick start

```sh
npm i @unz47/shaine
```

```js
import { shaine } from "@unz47/shaine";
import shaders from "@unz47/shaine/shaders";

shaders.forEach(s => shaine.register(s));
shaine.start();
```

50 bundled shaders: `aurora`, `blueprint`, `brushed`, `bubbles`, `cascade`, `circuit`, `confetti`, `contour`, `ember`, `equalizer`, `foil`, `frost`, `glass`, `glitch`, `halftone`, `hatch`, `hex`, `holo`, `honey`, `ink`, `knit`, `lava`, `leather`, `liquid`, `magnet`, `marble`, `maze`, `neon`, `petals`, `pixel`, `plaid`, `prism`, `radar`, `rain`, `sand`, `scallop`, `shimmer`, `silk`, `smoke`, `snow`, `spotlight`, `stars`, `storm`, `stripes`, `velvet`, `vinyl`, `water`, `watercolor`, `weave`, `wood`.

Every shader also answers a press with a short piece of abstract art: `bloom` ink flowers in layers · `shatter` shards fly and settle · `swirl` a vortex with arms · `chroma` rings of split light (default) · `moire` two ring patterns interfere · `kaleido` a kaleidoscope opens · `slice` slabs slide apart · `burst` strokes thrown outward · `topo` contour lines rise · `bauhaus` circles and triangles flip up · `melt` heavy drops run down · `lens` a glass drop swells. Quiet ones: `dent`, `ripple`, `click`, `none`. Pick one with `shaine-press="bloom"`.

To ship only the ones you use, import them by name: `import { silk, rain } from "@unz47/shaine/shaders"`. A shader is compiled the first time it is drawn, so registering all of them is fine too.

```html
<button shaine="ink" shaine-spread="1.4" style="--shaine-color: #ff8a5c">Send</button>
```

| | |
|---|---|
| React | `<Button shaine={name}>` (add `import "@unz47/shaine/react"` once for the types) |
| Vue | `<v-btn :shaine="name">` |
| Angular | `<button mat-button shaine="ink">`, or `[attr.shaine]="name"` for a variable |

`data-shaine="ink"` does the same. Use it with **Chakra UI, HeroUI and Fluent UI**, which drop attributes without `data-` on some components, or when you need valid HTML.

## Write your own

```js
shaine.register(`
// @name ember
// @description Glows like embers
vec4 surface(vec2 uv) {
  float n = fbm(uv * uResolution / 40. + uTime * .5);
  return vec4(mix(uColor, uDanger, uError), n * max(uHover, uLoading));
}`);
```

Need a state that only your app has? Name it and give a CSS selector:

```glsl
// @state done [data-done="true"]
```

`uDone` now eases between 0 and 1 like the built-in states.

Or hand [AI_GUIDE.md](AI_GUIDE.md) to your coding agent and describe the texture.

## Tested libraries

| | |
|---|---|
| React | shadcn/ui, MUI, Ant Design, Mantine, Chakra UI, HeroUI, Fluent UI |
| Angular | Angular Material, PrimeNG, NG-ZORRO, Taiga UI |
| Vue | Vuetify, PrimeVue, Element Plus, Quasar |
| Any framework | Ionic, Bootstrap, daisyUI, Web Awesome |

Each is tested with its real button, input and card in [`compat/`](compat).

## Limits

- It paints behind the content (or blends over plain inputs). It cannot distort text or images.
- Closed shadow roots are out of reach.
- Shaders run on the visitor's GPU. A heavy one can stall it, so do not run GLSL from people you do not trust.
- Without WebGL2, components keep their normal look.

## Development

```sh
npm install && npm run build
npm run demo                                  # then serve site/
npm --prefix compat ci --legacy-peer-deps     # once, for the tests
npm run test:compat                           # needs Python with playwright and pillow
```

MIT
