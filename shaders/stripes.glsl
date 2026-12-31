// @name stripes
// @description Diagonal candy stripes that roll while loading
// @animate active
// @press click
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  float near = smoothstep(70., 0., distance(px, uPointer * uResolution)) * uHover;
  float s = abs(fract((px.x + px.y) / 22. - uTime * .9 * uLoading) - .5);
  float z = abs(fract((px.x + abs(mod(px.y, 24.) - 12.) * 1.4) / 22.) - .5);
  s = mix(s, z, step(.5, uError));
  float w = .25 + .13 * near + .06 * uPress;
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, smoothstep(w + .03, w - .03, s) * (.3 + .15 * uHover + .15 * uLoading + .15 * uError));
}
