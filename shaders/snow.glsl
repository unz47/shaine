// @name snow
// @description Snow falling and settling along the bottom edge
// @animate always
// @press burst
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  float a = 0.;
  for (int i = 0; i < 3; i++) {
  float k = float(i), s = 17. + k * 8.;
  vec2 g = (px + vec2(sin(uTime * .5 + k * 2. + px.y / 50.) * 9., -uTime * (8. + k * 6.) * (1. + 2. * uLoading))) / s + k * 3.3 + uSeed, id = floor(g);
  float d = length(fract(g) - .5 - (vec2(hash(id), hash(id + 3.)) - .5) * .5);
  a = max(a, smoothstep(.17, .07, d) * step(.35, hash(id + 1.)) * (.55 + .15 * k));
  }
  float pile = 5. + uHover * 5. + uLoading * uResolution.y * (.2 + .15 * sin(uTime * 1.5)) + uError * uResolution.y * .3;
  pile += 13. * exp(-abs(px.x - uTap.x * uResolution.x) / 22.) * sin(min(uTap.z * 5., 3.1416)) * exp(-uTap.z); // press: the pile jumps
  float drift = smoothstep(2., 0., uResolution.y - px.y - pile * (.5 + fbm(vec2(px.x / 30., uSeed))));
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, max(a, drift * .55));
}
