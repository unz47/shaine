// @name velvet
// @description Velvet nap that turns where you brush it
// @animate active
// @press kaleido
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  vec2 d = (px - uPointer * uResolution) / vec2(60., 26.);
  float nap = fbm(px / vec2(60., 34.) + uSeed);
  float stroke = exp(-dot(d, d)) * uHover;
  float pass = smoothstep(.22, 0., abs(uv.x - .5 - .55 * sin(uTime * 2.2) + (nap - .5) * .5)) * uLoading;
  float tone = smoothstep(.35, .7, nap) * .4 + stroke * .5 + pass * .5;
  float ruffle = step(.52, noise(px / 9. + uSeed)) * uError * .35;
  float fuzz = .75 + .5 * hash(floor(px * 1.4));
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, (tone + ruffle) * fuzz);
}
