// @name blueprint
// @description Drafting grid with a crosshair at the pointer
// @animate active
// @press bauhaus
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  vec2 g = abs(fract(px / 12. + .5) - .5) * 12., G = abs(fract(px / 48. + .5) - .5) * 48., c = abs(px - uPointer * uResolution);
  float minor = smoothstep(.9, .3, min(g.x, g.y)) * .2, major = smoothstep(1.3, .5, min(G.x, G.y)) * .42;
  float cross1 = smoothstep(1.4, .5, min(c.x, c.y)) * uHover * .8, ring = smoothstep(1.4, .5, abs(length(c) - 13.)) * uHover * .8;
  float x = fract(uTime * .45) * 1.3 - .15, plot = smoothstep(.0, .02, x - uv.x) * smoothstep(.45, 0., x - uv.x) * uLoading;
  float curve = smoothstep(1.8, .6, abs(px.y - uResolution.y * (.5 + .3 * sin(px.x / 17.)))) * plot;
  float no = smoothstep(1.8, .8, abs(abs(uv.x - .5) - abs(uv.y - .5)) * min(uResolution.x, uResolution.y)) * uError;
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, max(max(minor, major), max(max(cross1, ring), max(max(curve, plot * .25), no * .8))));
}
