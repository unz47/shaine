// @name watercolor
// @description Watercolor washes with darker edges
// @animate active
// @press ripple
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  float near = smoothstep(80., 0., distance(px, uPointer * uResolution)) * uHover;
  float n = fbm(px / 42. + uSeed + vec2(uTime * .3 * uLoading, 0.)) + (fbm(px / 9. + uSeed) - .5) * .13;
  float lv = .5 - .16 * max(near, uLoading * (.5 + .5 * sin(uTime * 2.))), wash = smoothstep(lv - .015, lv + .025, n);
  float rim = smoothstep(.045, 0., abs(n - lv - .02)), second = smoothstep(.6, .63, n);
  float spill = smoothstep(.055, .02, abs(fbm(px / 20. + uSeed + 7.) - .5)) * uError;
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, max((wash * .26 + rim * .3 + second * .14) * (.85 + .3 * noise(px / 2.)), spill * .6));
}
