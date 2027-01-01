// @name cascade
// @description Falling columns of glyphs
// @animate always
// @press slice
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  float near = smoothstep(80., 0., distance(px, uPointer * uResolution)) * uHover;
  vec2 cell = vec2(14., 17.), id = floor(px / cell), f = fract(px / cell); float r = hash(vec2(id.x, 3.) + floor(uSeed));
  float t = uTime * (.22 + .3 * r) * (1. + 2. * uLoading) + r * 9., tail = fract(id.y / 9. - t + r);
  vec2 s = floor(f * vec2(4., 5.)); float in1 = step(s.x, 2.5) * step(s.y, 3.5);
  float glyph = step(.45, hash(id * 5. + s + floor(t * 2. + r * 5.) * mix(1., 3., uError))) * in1;
  float lit = pow(tail, 2.5);
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, glyph * max(lit * .85, max(near * .6, max(.1, uError * .5))));
}
