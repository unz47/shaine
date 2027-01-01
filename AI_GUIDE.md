# Shaine: how to put GLSL on UI components (guide for AI agents)

Shaine adds a background shader to a component of any UI library. Your job: write one GLSL file and apply it with the `shaine` attribute.

## Writing a shader

```glsl
// @name ember
// @description Glows like embers. For the main call to action
// @animate active
// @param strength 0.6 0 1 light intensity
vec4 surface(vec2 uv) {
  float n = fbm(uv * uResolution / 40. + vec2(0., uTime * .5));
  float a = smoothstep(.4, .8, n) * strength * (.4 + .6 * uHover);
  return vec4(mix(uColor, uDanger, uError), max(a, uLoading * n));
}
```

- Define only `vec4 surface(vec2 uv)`. Do not write `main`, `#version`, `precision` or uniform declarations.
- `uv` runs 0..1 from the top left. Return `vec4(color, opacity)`, not premultiplied.
- GLSL ES 3.00. Write floats as `1.`. No textures.
- `@name`: lowercase letters, digits, hyphens.
- `@animate active` (default) moves only during interaction or loading. `always` never stops, so use it on a few components per screen.
- `@press name` picks what a press does. You get it for free, Shaine bends and paints over your texture: `bloom` ink flowers in layers · `shatter` shards fly and settle · `swirl` a vortex with arms · `chroma` rings of split light (default) · `moire` two ring patterns interfere · `kaleido` a kaleidoscope opens · `slice` slabs slide apart · `burst` strokes thrown outward · `topo` contour lines rise · `bauhaus` circles and triangles flip up · `melt` heavy drops run down · `lens` a glass drop swells. Quiet ones: `dent`, `ripple`, `click`, `none`. Their colors come from the component's own color. `shaine-press="swirl"` overrides it on one component.
- `@param name default min max description` adds a `float`. Names are lowercase letters and digits, except `target`, `contrast`, `press` and `canvas`. Set it in HTML with `shaine-name="0.8"`.
- `@state name selector` adds a state of your own. While the component matches the CSS selector, `uName` eases to 1. Example: `// @state done [data-done="true"]` gives `uDone`. Any attribute or class works; pseudo-classes such as `:checked` are not tracked. Names are lowercase letters and digits, except the six built-in states. A state of your own does not keep an `active` shader animating.

## Uniforms

| Name | Meaning |
|---|---|
| `uHover` `uFocus` `uPress` `uLoading` `uError` `uDisabled` | Component states, eased between 0 and 1 |
| `vec2 uPointer` | Pointer position, 0..1 |
| `vec3 uTap` | xy = last press (0..1), z = seconds since. Drawing stops about 2 s after a press |
| `vec2 uResolution` | Component size in CSS px |
| `uTime` `uSeed` `uRadius` | Seconds, a random number per component, corner radius in px |
| `vec3 uColor` | CSS variable `--shaine-color`, or the text color |
| `vec3 uDanger` | CSS variable `--shaine-danger`, red by default |
| `vec3 uInk` `uBase` | The component's text and background colors |

Helpers: `hash(vec2)`, `noise(vec2)`, `fbm(vec2)` (floats, 0..1) and `edge(uv)` (distance inward from the rounded border, px).

## Rules

1. Size patterns with `uv * uResolution` (px). With `uv` alone they stretch on wide components.
2. Always react to `uLoading` and `uError`, and change the shape, not only the speed: a still frame should tell loading from rest. They support text and `aria-*`, never replace them.
3. Build on `uColor`. Do not swap its channels, that invents hues the design never had. Fixed colors will clash with the host design.
4. Stay subtle at rest, but visible: aim for 10 to 25% average opacity. Motifs under 8 px, or thinner than 1.5 px, vanish on a 48 px button. Never flash more than 3 times a second.
5. Never call `pow` with a base that can be negative, some GPUs return garbage. Write `pow(abs(x), 2.)`.
6. At most 8 loop iterations. Many components may draw at once.

Contrast with the text is protected automatically: colors are darkened under light text and lightened under dark text. White light under white text therefore turns gray. Shape patterns with opacity rather than brightness. For surfaces without text, opt out with `shaine-contrast="off"`.

## Applying it

```html
<button shaine="ember">Sign up</button>
<mat-form-field shaine="contour">…</mat-form-field>
```

- Put the attribute on the library's own component tag. Shaine finds the painted surface, also inside open shadow roots.
- React: `shaine={name}` (types: `import "@unz47/shaine/react"`). Vue: `:shaine="name"`. Angular: `[attr.shaine]="name"` for a variable.
- With Chakra UI, HeroUI and Fluent UI always write `data-shaine="..."` (and `data-shaine-target` etc.): they drop attributes without `data-`. The `data-` form works everywhere.
- Only if it lands on the wrong element, set `shaine-target` to an inner selector.
- A library's own `loading` and `error` props reach `uLoading` and `uError`. Where there is none, set `aria-busy="true"` or `aria-invalid="true"`.
- If a library drops unknown attributes, wrap the component in a `div` and put the attribute there.
- Tested (button, input, card): shadcn/ui, MUI, Ant Design, Mantine, Chakra UI, HeroUI, Fluent UI, Angular Material, PrimeNG, NG-ZORRO, Taiga UI, Ionic, Vuetify, PrimeVue, Element Plus, Quasar, Bootstrap, daisyUI, Web Awesome.

```js
import { shaine } from "@unz47/shaine";
shaine.register(glsl);   // { ok, errors: [{ line, message }], info }
shaine.start();          // then just add or remove attributes
shaine.catalog();        // registered shaders and their parameters
```

If `ok` is false, fix the reported lines and register again. `shaine.check(glsl)` compiles without registering.
