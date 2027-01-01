// @name rain
// @description Drops sliding down a window. The pointer wipes them away
// @animate always
// @press chroma
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  float a = 0.;
  for (int i = 0; i < 2; i++) {
  float k = float(i), w = 17. + k * 9., c = floor(px.x / w), r = hash(vec2(c, k) + uSeed);
  float y = fract(px.y / (60. + k * 22.) - uTime * (.1 + .2 * r) * (1. + 2.5 * uLoading) + r);
  float x = fract(px.x / w) - .5 + .1 * sin(px.y / 9. + r * 20.);
  float drop = smoothstep(.27, .13, length(vec2(x, (y - .8) * 3.)));
  float trail = smoothstep(.12, .02, abs(x)) * smoothstep(.05, .8, y) * step(y, .8);
  a = max(a, (drop + trail * (.4 + .4 * uLoading)) * step(.25, r));
  }
  float wipe = smoothstep(38., 16., distance(px, uPointer * uResolution)) * uHover;
  float fog = smoothstep(.3, .8, fbm(px / 30. + uSeed)) * uError * .5;
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, max(a * .7, fog) * (1. - wipe));
}
