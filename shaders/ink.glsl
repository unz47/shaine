// @name ink
// @description Ink bleeds out from where you press. For submit and confirm buttons
// @press bloom
// @param spread 1.0 0.3 2 spread speed
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  float rough = (fbm(px / 14. + uSeed) - .5) * 26.;
  float age = uTap.z * spread;
  float reach = 190. * (1. - exp(-age * 2.6));
  float drop = smoothstep(reach, reach - 14., distance(px, uTap.xy * uResolution) + rough) * (1. - smoothstep(.5, 1.7, age));
  float hov = smoothstep(46., 6., distance(px, uPointer * uResolution) + rough * .7) * uHover * .55;
  float fill = fract(uTime * .45) * 1.5 - .2;
  float load = smoothstep(.12, 0., abs(uv.x + rough / 160. - fill)) * uLoading * .8;
  float err = smoothstep(16., 0., edge(uv) + rough * .5) * uError * .8;
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, max(max(drop, hov), max(load, err)));
}
