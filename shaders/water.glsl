// @name water
// @description A net of light on water. Pressing makes ripples
// @animate always
// @press ripple
// @param calm 0.5 0 1 stillness
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  float d = distance(px, uTap.xy * uResolution);
  float ripple = sin(d / 5. - uTap.z * 22.) * exp(-uTap.z * 2.2) * smoothstep(uTap.z * 230. + 8., uTap.z * 230. - 30., d);
  vec2 p = px / 34. + ripple * .35 + uSeed;
  float t = uTime * mix(1.1, .35, calm) * (1. + 2. * uLoading), c = 0.;
  vec2 q = p;
  for (int i = 1; i <= 4; i++) {
    float f = float(i);
    q = p + vec2(cos(t / f + q.x) + sin(t - q.y), sin(t / f - q.y) + cos(t + q.x)) * .8;
    c += .07 / max(abs(sin(q.x) * cos(q.y)), .035);
  }
  float net = smoothstep(.45, 1.7, c);
  vec3 deep = mix(uColor, uDanger, uError);
  bool dark = dot(uInk, vec3(.333)) > .5; // light text means a dark base: put the color in the net
  vec3 col = dark ? deep : mix(deep, vec3(1.), net * .75);
  float a = (dark ? .08 + net * .75 : .45 + net * .4) + ripple * .25 + .15 * uHover;
  return vec4(col, a);
}
