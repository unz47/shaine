// @name sand
// @description Wind ripples in sand. The pointer leaves a dent
// @animate active
// @press ripple
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  vec2 d = px - uPointer * uResolution; float dent = exp(-dot(d, d) / 800.) * uHover;
  float h = px.y + (fbm(px / 50. + uSeed) - .5) * 52. + dent * 16.;
  float rip = pow(.5 + .5 * sin(h / 2.6 - uTime * 3. * uLoading), 2.);
  rip *= mix(1., step(.45, noise(px / 9. + uSeed)), uError);
  float grain = hash(floor(px * 1.3) + 3.);
  float band = exp(-pow(abs((uv.x - fract(uTime * .5) * 1.5 + .25) * 4.5), 2.)) * uLoading;
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, rip * (.42 + .4 * band) + grain * .14 + dent * .2);
}
