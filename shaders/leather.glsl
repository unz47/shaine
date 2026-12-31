// @name leather
// @description Grained leather that smooths out under a press
// @animate active
// @press dent
// x = nearest, y = second nearest distance, z = random tone of the cell
vec3 cells(vec2 p) {
  vec2 g = floor(p), f = fract(p); vec3 r = vec3(9.);
  for (int i = 0; i < 9; i++) {
    vec2 o = vec2(float(i % 3), float(i / 3)) - 1., q = g + o;
    float d = length(o + vec2(hash(q), hash(q + 5.)) - f);
    if (d < r.x) r = vec3(d, r.x, hash(q + 2.)); else r.y = min(r.y, d);
  }
  return r;
}
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  vec2 d = px - uPointer * uResolution; float near = exp(-dot(d, d) / 1400.) * uHover;
  vec3 c = cells(px / 12. + (fbm(px / 20. + uSeed) - .5) * 1.4 + uSeed);
  float crease = smoothstep(.2, .03, c.y - c.x) * (1. - .8 * uPress * near);
  float light = smoothstep(.6, .1, c.x) * (.1 + .4 * near);
  float sweep = exp(-pow(abs((uv.x - fract(uTime * .5) * 1.5 + .25) * 5.), 2.)) * uLoading;
  float seam = step(.4, fract((px.x + px.y) / 11.)) * smoothstep(2.5, 1.5, abs(edge(uv) - 6.)) * uError;
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, max(crease * (.45 + .2 * near + .4 * sweep) + light, seam * .9));
}
