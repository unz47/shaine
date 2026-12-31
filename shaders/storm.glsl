// @name storm
// @description Storm clouds with slow lightning
// @animate always
// @press ripple
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  float cloud = smoothstep(.32, .8, fbm(px / 38. + uSeed + vec2(uTime * .12, 0.)));
  float beat = uTime * 1.1, k = floor(beat), f = fract(beat), a = 0.;
  for (int i = 0; i < 2; i++) {
  float s = k * 7.3 + float(i) * 31. + uSeed;
  float x = (hash(vec2(s, 1.)) * .8 + .1) * uResolution.x; x = mix(x, uPointer.x * uResolution.x, uHover * (1. - float(i)));
  x += (fbm(vec2(px.y / 13., s)) - .5) * 60. + (noise(vec2(px.y / 4., s)) - .5) * 7.;
  a = max(a, smoothstep(2.4, .6, abs(px.x - x)) + exp(-abs(px.x - x) / 9.) * .45);
  }
  float on = smoothstep(0., .12, f) * smoothstep(1., .35, f);
  float crack = smoothstep(.04, .012, abs(fbm(px / 24. + uSeed) - .5)) * uError * .8;
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, max(cloud * .4, max(a * on * max(max(uHover, uLoading), .0), crack)));
}
