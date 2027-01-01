// @name hex
// @description Hexagon tiles that light up around the pointer
// @animate active
// @press kaleido
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  const vec2 s = vec2(1., 1.7320508); vec2 p = px / 19.;
  vec4 h = floor(vec4(p, p - vec2(.5, 1.)) / s.xyxy) + .5; vec4 q = vec4(p - h.xy * s, p - (h.zw + .5) * s);
  vec4 c = dot(q.xy, q.xy) < dot(q.zw, q.zw) ? vec4(q.xy, h.xy) : vec4(q.zw, h.zw + .5);
  vec2 a = abs(c.xy), mid = c.zw * s * 19.; float e = .5 - max(dot(a, s * .5), a.x), r = hash(c.zw + 7.);
  float line = smoothstep(.1, .04, e), near = smoothstep(62., 0., distance(mid, uPointer * uResolution)) * uHover;
  float wave = pow(.5 + .5 * sin((mid.x + mid.y) / 26. - uTime * 5.), 4.) * uLoading;
  near = max(near, smoothstep(26., 0., abs(distance(mid, uTap.xy * uResolution) - uTap.z * 240.)) * exp(-uTap.z * 1.6)); // press: a ring of tiles lights up
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, max(line * .32, smoothstep(.05, .1, e) * max(max(near * .75, wave * .6), max(r * .13, step(.55, r) * uError * .6))));
}
