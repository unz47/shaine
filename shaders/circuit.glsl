// @name circuit
// @description Signals running along circuit traces
// @animate active
// @press bauhaus
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  float near = smoothstep(90., 0., distance(px, uPointer * uResolution)) * uHover;
  vec2 g = px / 16., id = floor(g), f = fract(g) - .5; float r = hash(id + floor(uSeed));
  if (r < .5) f.x = -f.x;
  float bend = min(abs(f.x + f.y - .5), abs(f.x + f.y + .5)) * .7071, plus = min(abs(f.x), abs(f.y));
  float cross1 = step(.72, r), d = mix(bend, plus, cross1), trace = smoothstep(.1, .05, d);
  float pad = smoothstep(.24, .18, length(f)) * step(.86, r);
  float sig = smoothstep(.55, 1., sin(noise(px / 40. + uSeed) * 18. - uTime * 5.)) * max(uLoading, near);
  sig = max(sig, smoothstep(30., 0., abs(distance(px, uTap.xy * uResolution) - uTap.z * 230.)) * exp(-uTap.z * 1.5)); // press: a pulse runs out along the traces
  float cut = step(.6, hash(id + 5.)) * uError;
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, max(trace, pad) * (.32 + .6 * sig + .3 * uError) * (1. - cut));
}
