// @name marble
// @description Polished marble with soft veins
// @animate active
// @press shatter
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  float near = smoothstep(100., 0., distance(px, uPointer * uResolution)) * uHover;
  vec2 p = px / 52. + uSeed; float w = fbm(p + uTime * .22 * uLoading);
  float s = abs(sin((p.x + p.y * .7) * 1.5 + w * 7.));
  float vein = smoothstep(.16, 0., s), wash = smoothstep(.75, 0., s) * .22;
  float fine = smoothstep(.03, .008, abs(fbm(p * 1.7 + w) - .5)) * (.25 + .6 * uError);
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, max(vein * (.5 + .3 * max(near, uLoading)) + wash, fine));
}
