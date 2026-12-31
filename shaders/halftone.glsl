// @name halftone
// @description Print halftone. Dots swell near the pointer. For lively surfaces
// @press click
// @param pitch 7 4 16 dot spacing in px
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  mat2 r = mat2(.7071, -.7071, .7071, .7071);
  vec2 q = r * px / pitch, cell = floor(q) + .5;
  vec2 c = (cell * pitch) * r;
  float near = smoothstep(80., 0., distance(c, uPointer * uResolution)) * uHover;
  float ramp = .18 + .5 * smoothstep(.1, 1.1, c.x / uResolution.x);
  float wave = (.5 + .5 * sin(c.x / 14. - uTime * 7.)) * uLoading * .55;
  float ring = smoothstep(26., 0., abs(distance(c, uTap.xy * uResolution) - uTap.z * 260.)) * exp(-uTap.z * 2.5);
  float shake = uError * .35 * step(.4, hash(cell + floor(uTime * 9.)));
  float size = min(ramp + near * .45 + wave + ring * .6 + shake + uFocus * .1, 1.05) * .62;
  float dotv = smoothstep(size, size - .16, length(q - cell));
  return vec4(mix(uColor, uDanger, uError), dotv * .8);
}
