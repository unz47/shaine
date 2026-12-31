// @name contour
// @description Map contour lines. Quiet, stays out of the way. For inputs and lists
// @press ripple
// @param lines 7 3 16 number of lines
// @param opacity 0.5 0 1 line opacity
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  float hill = exp(-pow(abs(distance(px, uPointer * uResolution) / 46.), 2.)) * uHover * .35;
  float drift = uTime * (.12 * uHover + .1 * uFocus + .5 * uLoading);
  float h = fbm(px / 75. + uSeed + drift) + hill;
  h += uError * .07 * sin(px.x * .5 + uTime * 14.);
  float v = h * lines, w = fwidth(v);
  float line = 1. - smoothstep(w * .6, w * 1.7, abs(fract(v - .5) - .5));
  float a = line * opacity * (.55 + .45 * max(uHover, max(uFocus, max(uLoading, uError))));
  return vec4(mix(uColor, uDanger, uError), a);
}
