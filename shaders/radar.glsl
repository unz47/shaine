// @name radar
// @description A sweep that circles the component
// @animate always
// @press ripple
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  vec2 o = mix(vec2(.5), uPointer, uHover) * uResolution, p = px - o; float d = length(p), t = uTime * (.8 + 1.8 * uLoading);
  float ring = smoothstep(1.4, .5, abs(mod(d + 9., 22.) - 11.)), axes = smoothstep(1.2, .4, min(abs(p.x), abs(p.y)));
  float sweep = pow(abs(1. - fract((t - atan(p.y, p.x)) / 6.2832)), 5.);
  vec2 g = px / 26. + uSeed, id = floor(g); float blip = smoothstep(.17, .1, length(fract(g) - .5 - (vec2(hash(id), hash(id + 2.)) - .5) * .5)) * step(.62 - .4 * uError, hash(id + 6.));
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, max(max(ring * .26, axes * .2), max(sweep * .6, blip * max(.25 + .6 * sweep, uError * .85))));
}
