// @name petals
// @description Petals drifting down
// @animate always
// @press ripple
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  float a = 0.;
  for (int i = 0; i < 3; i++) {
  float k = float(i), s = 25. + k * 9.;
  vec2 g = (px + vec2(sin(uTime * .6 + k * 2. + px.y / 40.) * 8. - uTime * 40. * uLoading, -uTime * (7. + k * 4.))) / s + k * 5.3 + uSeed, id = floor(g);
  vec2 f = fract(g) - .5 - (vec2(hash(id), hash(id + 3.)) - .5) * .4; float th = hash(id + 8.) * 6.28 + uTime * .7;
  f = mat2(cos(th), -sin(th), sin(th), cos(th)) * f;
  float notch = smoothstep(.02, .05, length(f - vec2(.23, 0.)));
  float leaf = smoothstep(.23, .18, length(f * vec2(1., 1.7 + f.x * 1.6))) * notch;
  a = max(a, leaf * step(.42, hash(id + 1.)) * (.75 - .15 * k) * (.7 + .6 * abs(f.y) / .15 * .3));
  }
  float near = smoothstep(80., 0., distance(px, uPointer * uResolution)) * uHover;
  float wilt = smoothstep(.5, .62, fbm(px / 9. + uSeed)) * uError;
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, a * (.8 + .2 * near) + wilt * .35);
}
