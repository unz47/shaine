// @name shimmer
// @description A single glint that crosses on hover and repeats while loading
// @animate active
// @press chroma
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  float x = (px.x + px.y * .6) / (uResolution.x + uResolution.y * .6);
  float c = mix(-.15 + 1.3 * uHover, fract(uTime * .65) * 1.5 - .25, step(.05, uLoading)), d = x - c;
  float glint = exp(-d * d * 160.) + .7 * exp(-pow(abs(d + .1), 2.) * 1600.);
  float base = .1 + .14 * smoothstep(1., 0., uv.y), err = step(.5, fract((px.x + px.y) / 14.)) * smoothstep(12., 9., edge(uv)) * uError;
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, max(base + .07 * uHover + glint * .6, err * .55));
}
