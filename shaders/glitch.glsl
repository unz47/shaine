// @name glitch
// @description Signal glitches in horizontal slices
// @animate active
// @press slice
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  float amount = .16 + .5 * uHover + .7 * uLoading + .6 * uError, a = 0.;
  for (int i = 0; i < 3; i++) {
  float k = float(i), h = 6. + k * 7., row = floor(px.y / h), t = floor(uTime * (.8 + k * .3)) + k * 9.;
  float r = hash(vec2(row + uSeed, t)), x0 = hash(vec2(row, t + 3.)) * 1.2 - .2, w = .1 + .45 * hash(vec2(t, row + 5.));
  a = max(a, step(1. - amount * .55, r) * step(x0, uv.x) * step(uv.x, x0 + w) * (.3 + .4 * hash(vec2(row, k))));
  }
  float base = smoothstep(.42, .2, abs(fract(px.y / 5.) - .5)) * .13;
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, max(a, base));
}
