// @name plaid
// @description Tartan cloth in one color
// @animate active
// @press kaleido
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  float near = smoothstep(90., 0., distance(px, uPointer * uResolution)) * uHover;
  vec2 g = abs(fract((px + vec2(uTime * 22. * uLoading, 0.)) / 44. + .25) - .5);
  vec2 wide = smoothstep(.27, .25, g), thin = smoothstep(.035, .02, abs(g - .38));
  float twill = .7 + .3 * step(.5, fract((px.x + px.y) / 5.));
  float a = (wide.x + wide.y) * .2 + (thin.x + thin.y) * .3;
  float band = exp(-pow(abs((uv.x - fract(uTime * .5) * 1.5 + .25) * 4.5), 2.)) * uLoading;
  float cut = step(.5, fract((px.x - px.y) / 22.)) * uError * .3;
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, a * twill * (1. + .7 * near + 1.4 * band - .3 * uLoading) + cut);
}
