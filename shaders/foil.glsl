// @name foil
// @description Crumpled foil that catches the light
// @animate active
// @press shatter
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
  vec2 p = px / 34. + uSeed; vec3 c = cells(p + (noise(p * 1.5) - .5) * .5);
  vec2 l = mix(vec2(.3, .2), uPointer, uHover);
  float ang = c.z * 6.283 + (l.x * 3. + l.y * 2.) + uTime * 2.4 * uLoading;
  float face = .5 + .5 * sin(ang + dot(p, vec2(cos(c.z * 40.), sin(c.z * 40.))) * 1.3);
  float ridge = smoothstep(.08, .01, c.y - c.x);
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, pow(face, 2.2) * (.5 + .25 * uHover) + ridge * (.16 + .7 * uError));
}
