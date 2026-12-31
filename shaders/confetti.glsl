// @name confetti
// @description Paper confetti. A press throws it outward
// @animate active
// @press none
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  vec2 d = px - uTap.xy * uResolution; float age = uTap.z;
  px -= normalize(d + .01) * 60. * exp(-length(d) / 70.) * smoothstep(0., .12, age) * exp(-age * 2.2);
  float a = 0.;
  for (int i = 0; i < 3; i++) {
  float k = float(i), s = 19. + k * 6.;
  vec2 g = (px + vec2(k * 9., -uTime * (30. + 14. * k) * uLoading)) / s + k * 4.1 + uSeed, id = floor(g);
  float r = hash(id + 2.), th = r * 6.28 + uTime * (3. * uLoading + uHover) * (r - .5) * 2.;
  vec2 f = mat2(cos(th), -sin(th), sin(th), cos(th)) * (fract(g) - .5 - (vec2(hash(id), hash(id + 5.)) - .5) * .35) * s;
  vec2 b = abs(f) - vec2(4.4, 2. - .8 * uError);
  a = max(a, smoothstep(.8, -.4, max(b.x, b.y)) * step(.45, hash(id + 9.)) * (.3 + .5 * r));
  }
  float x = step(.5, fract((px.x + px.y) / 16.)) * uError * .22;
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, max(a, x));
}
