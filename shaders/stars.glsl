// @name stars
// @description Stars that twinkle, with the odd bright glint
// @animate always
// @press ripple
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  float s = 0.;
  for (int i = 0; i < 3; i++) {
  float k = float(i), z = 15. + k * 11.;
  vec2 g = px / z + vec2(uTime * (.03 + .8 * uLoading) * (1. + k), k * 13.) + uSeed, id = floor(g);
  float r = hash(id + 3.); vec2 f = (fract(g) - .5 - (vec2(hash(id), hash(id + 7.)) - .5) * .5) * z;
  f.x /= 1. + 5. * uLoading;
  float dot1 = smoothstep(2.3, .8, length(f));
  float glint = exp(-abs(f.x) * .9 - abs(f.y) * .22) + exp(-abs(f.y) * .9 - abs(f.x) * .22);
  s = max(s, max(dot1, glint * step(.8, r)) * step(.4, r) * (.65 + .35 * sin(uTime * 1.6 + r * 40.)));
  }
  float near = smoothstep(90., 0., distance(px, uPointer * uResolution)) * uHover;
  s *= 1. + 1.2 * smoothstep(40., 0., abs(distance(px, uTap.xy * uResolution) - uTap.z * 210.)) * exp(-uTap.z * 1.5); // press: a wave of light
  float haze = smoothstep(.45, .8, fbm(px / 40. + uSeed)) * (.16 + .45 * uError);
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, max(s * (.7 + .3 * near), haze));
}
