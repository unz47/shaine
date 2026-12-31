// @name smoke
// @description Smoke curling upward
// @animate always
// @press ripple
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  float near = smoothstep(90., 0., distance(px, uPointer * uResolution)) * uHover;
  vec2 p = px / 40. + uSeed; float t = uTime * (.16 + .5 * uLoading);
  vec2 q = vec2(fbm(p + vec2(0., t)), fbm(p + vec2(5.2, t * 1.3)));
  float n = fbm(p * vec2(1.2, .8) + q * 2.6 + vec2(0., t * 1.6));
  float thick = smoothstep(.36 - .1 * max(near, uLoading), .74, n);
  float choke = smoothstep(.1, .0, abs(n - .5)) * uError * .4;
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, thick * .75 + choke);
}
