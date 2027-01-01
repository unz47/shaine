// @name hatch
// @description Pencil hatching that gets denser where you point
// @animate active
// @press bauhaus
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  float near = smoothstep(80., 0., distance(px, uPointer * uResolution)) * uHover;
  float w = (noise(px / 14. + uSeed) - .5) * 3.;
  float grain = .55 + .45 * noise(px * 1.1);
  float h1 = smoothstep(.34, .12, abs(fract((px.x + px.y + w) / 6.5) - .5)), h2 = smoothstep(.34, .12, abs(fract((px.x - px.y + w) / 6.5) - .5));
  float shade = fbm(px / 40. + uSeed + 3.);
  float sweep = smoothstep(.25, 0., abs(uv.x - fract(uTime * .5) * 1.5 + .25)) * uLoading;
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, max(h1 * smoothstep(.25, .6, shade + near * .4) * .5, h2 * max(max(near, sweep), uError) * .6) * grain);
}
