// @name weave
// @description Woven cloth. Dents under the pointer, frays on error. For calm texture
// @press bauhaus
// @param thread 5 3 12 thread width in px
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  px.x += uError * 5. * (noise(vec2(floor(px.y / thread), floor(uTime * 8.))) - .5) * 2.;
  vec2 dent = (uPointer * uResolution - px);
  px += dent * exp(-dot(dent, dent) / 900.) * (.25 * uHover + .4 * uPress);
  vec2 g = px / thread, id = floor(g), f = fract(g) - .5;
  float over = mod(id.x + id.y, 2.);
  float body = over > .5 ? cos(f.y * 3.1416) * (.8 + .2 * cos(f.x * 3.1416)) : cos(f.x * 3.1416) * (.8 + .2 * cos(f.y * 3.1416));
  float tone = .75 + .25 * hash(id);
  float shine = smoothstep(.35, 0., abs(uv.x - fract(uTime * .6) * 1.6 + .3)) * uLoading;
  vec3 col = mix(uColor, uDanger, uError * .85) * (.45 + .6 * body) * tone + shine * .5;
  return vec4(col, .55 + .2 * uHover + .1 * uFocus);
}
