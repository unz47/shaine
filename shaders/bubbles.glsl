// @name bubbles
// @description Bubbles rising through a drink. They pop under the pointer
// @animate always
// @press ripple
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  float a = 0.;
  for (int i = 0; i < 3; i++) {
  float k = float(i), s = 22. + k * 9.;
  vec2 q = px + vec2(sin(uTime * .8 + px.y / 26. + k * 2.) * 4., uTime * (9. + k * 5.) * (1. + 2.5 * uLoading)), g = q / s + k * 4.7 + uSeed, id = floor(g);
  float r = hash(id), size = .13 + .2 * r; vec2 f = fract(g) - .5 - (vec2(hash(id + 3.), hash(id + 7.)) - .5) * (1. - 2. * size) * .9;
  float d = length(f), px1 = 1. / s;
  float ring = smoothstep(1.6 * px1, .5 * px1, abs(d - size)), shine = smoothstep(.34 * size, .1 * size, length(f + size * .42));
  a = max(a, (ring * .8 + shine * .7 + step(d, size) * (.14 + .4 * uError)) * step(.35, hash(id + 1.)));
  }
  float pop = smoothstep(26., 12., distance(px, uPointer * uResolution)) * uHover;
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, a * (1. - pop) * .85);
}
