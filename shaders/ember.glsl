// @name ember
// @description Embers breathing under ash
// @animate always
// @press ripple
vec4 surface(vec2 uv) {
  vec2 p = uv * uResolution / 32.;
  float ash = fbm(p + vec2(0., uTime * .25));
  float glow = smoothstep(.42, .78, ash);
  float near = exp(-distance(uv * uResolution, uPointer * uResolution) / 60.) * uHover;
  float load = uLoading * (.5 + .5 * sin(uTime * 3. - uv.x * 6.));
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, glow * (.45 + .3 * uError) + near * .5 + load * .5);
}
