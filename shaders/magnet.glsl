// @name magnet
// @description Iron filings that line up with the pointer
// @animate active
// @press moire
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  vec2 g = px / 11., id = floor(g), f = (fract(g) - .5) * 11., mid = (id + .5) * 11.; vec2 to = mid - uPointer * uResolution;
  float rest = fbm(mid / 60. + uSeed) * 9., pull = uHover * exp(-length(to) / 130.);
  float kick = smoothstep(34., 0., abs(distance(mid, uTap.xy * uResolution) - uTap.z * 190.)) * exp(-uTap.z * 1.8); // press: a shock turns the filings
  vec2 dir = normalize(mix(vec2(cos(rest), sin(rest)), normalize(to + .01), min(1., pull * 1.6)) + .001);
  float spin = uTime * 3. * uLoading + mid.x / 30. * uLoading + kick * 2.4 + (hash(id) - .5) * 5. * uError; dir = mat2(cos(spin), -sin(spin), sin(spin), cos(spin)) * dir;
  float along = dot(f, dir), across = dot(f, vec2(-dir.y, dir.x)), len = 3.6 + 1.6 * pull;
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, smoothstep(1.5, .7, length(vec2(max(abs(along) - len, 0.), across))) * (.38 + .5 * pull + .15 * uLoading + .25 * uError));
}
