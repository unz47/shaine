// @name scallop
// @description Overlapping fans, like waves in an old print
// @animate active
// @press moire
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  float near = smoothstep(80., 0., distance(px, uPointer * uResolution)) * uHover;
  const float r = 17.; float h = r * .5, row0 = floor(px.y / h) + 2., a = 0., hit = 0.;
  for (int i = 0; i < 5; i++) {
  float row = row0 - float(i), off = mod(row, 2.) * r, cx = floor((px.x - off) / (2. * r) + .5) * 2. * r + off;
  float bob = sin(uTime * 4. - cx / 26. + row) * 2.5 * uLoading, d = distance(px, vec2(cx, row * h + bob));
  float on = step(d, r) * (1. - hit); hit = max(hit, on);
  float lines = smoothstep(.34, .22, abs(fract(d / r * 3. + .5) - .5));
  float tone = hash(vec2(cx, row) + 1.); a += on * mix(lines, step(tone, .55), uError * .7);
  }
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, a * (.34 + .35 * near + .12 * uLoading));
}
