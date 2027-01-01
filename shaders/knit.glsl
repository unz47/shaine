// @name knit
// @description Knitted stitches that stretch under the pointer
// @animate active
// @press swirl
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  vec2 d = px - uPointer * uResolution; px -= d * .3 * exp(-dot(d, d) / 1100.) * uHover;
  px.y += sin(px.x / 18. - uTime * 5.) * 3. * uLoading;
  vec2 g = px / vec2(13., 11.); float x = fract(g.x) - .5, y = g.y + abs(x) * 1.2;
  float st = smoothstep(.5, .15, abs(fract(y) - .5)) * smoothstep(.5, .4, abs(x)) * smoothstep(.01, .09, abs(x));
  float band = exp(-pow(abs((uv.x - fract(uTime * .5) * 1.5 + .25) * 4.5), 2.)) * uLoading;
  float drop = uError * step(.74, hash(floor(vec2(g.x, y))));
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, st * (.48 + .2 * uHover + .4 * band - .15 * uLoading) * (1. - drop));
}
