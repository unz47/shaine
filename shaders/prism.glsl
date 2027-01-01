// @name prism
// @description Triangular facets with shifting tones
// @animate active
// @press shatter
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  float near = smoothstep(90., 0., distance(px, uPointer * uResolution)) * uHover;
  vec2 p = px / 27.; p = vec2(p.x - p.y * .57735, p.y * 1.1547) + uSeed; vec2 id = floor(p), f = fract(p);
  float up = step(1., f.x + f.y), r = hash(id + up * 17.3), side = up > .5 ? min(min(1. - f.x, 1. - f.y), f.x + f.y - 1.) : min(min(f.x, f.y), 1. - f.x - f.y);
  float tone = .5 + .5 * sin(r * 6.283 + (id.x + id.y) * .4 - uTime * 3.5 * uLoading + near * 3.);
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, tone * (.36 + .2 * near + .14 * uLoading) + smoothstep(.09, .03, side) * uError * .7);
}
