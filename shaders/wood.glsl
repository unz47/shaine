// @name wood
// @description Planed wood grain. For cards and calm buttons
// @animate active
// @press swirl
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  float near = smoothstep(90., 0., distance(px, uPointer * uResolution)) * uHover;
  float n = fbm(px / vec2(110., 26.) + uSeed);
  float ring = abs(fract(px.y / 26. + n * 5. - uTime * .35 * uLoading) - .5) * 2.;
  float fiber = noise(vec2(px.x / 26., px.y / 1.6) + uSeed);
  float band = exp(-pow(abs((uv.x - fract(uTime * .5) * 1.5 + .25) * 4.5), 2.)) * uLoading;
  float crack = smoothstep(.035, .01, abs(fbm(px / vec2(70., 12.) + uSeed + 9.) - .5)) * uError;
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, max(smoothstep(.35, 1., ring) * (.42 + .3 * near + .35 * band) + fiber * .14, crack * .85));
}
