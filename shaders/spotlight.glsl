// @name spotlight
// @description A soft light that follows the pointer. The quietest one, for cards and lists
// @animate active
// @press chroma
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  float d = distance(px, uPointer * uResolution), e = edge(uv);
  float glow = exp(-d * d / 7000.) * uHover, rim = smoothstep(2.2, 1., e) * exp(-d * d / 16000.) * uHover;
  float rest = smoothstep(26., 0., e) * .1, a = uTime * 3.5; vec2 p = (px / uResolution - .5);
  float run = pow(.5 + .5 * cos(atan(p.y, p.x) - a), 5.) * smoothstep(12., 0., e) * uLoading;
  float err = max(smoothstep(3., 2., e), smoothstep(22., 0., e) * .3) * uError;
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, max(max(glow * .34 + rest, rim * .9), max(run * .9, err * .8)));
}
