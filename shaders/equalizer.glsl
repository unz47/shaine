// @name equalizer
// @description Level meters that move like music
// @animate always
// @press bauhaus
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  float w = 9., c = floor(px.x / w), x = abs(fract(px.x / w) - .5), r = hash(vec2(c, 2.) + floor(uSeed));
  float near = exp(-pow(abs((c * w + 4.5 - uPointer.x * uResolution.x) / 34.), 2.)) * uHover;
  float hit = exp(-abs(c * w + 4.5 - uTap.x * uResolution.x) / 40.) * exp(-uTap.z * 3.) * abs(cos(uTap.z * 9.)); // press: the bars jump
  float beat = .5 + .5 * sin(uTime * (2.2 + 2.6 * r) * (1. + uLoading) + r * 20.);
  float h = .1 + .28 * r * (.6 + .4 * beat) + max(near * .4, hit * .75) + uLoading * .5 * beat; h = mix(h, .16 + .7 * step(.6, r), uError);
  float seg = smoothstep(.5, .3, abs(fract(px.y / 5.) - .5)), on = step(1. - uv.y, h), peak = smoothstep(2., .8, abs((1. - uv.y - h - .08) * uResolution.y));
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, smoothstep(.42, .34, x) * max(on * seg * (.35 + .35 * (1. - uv.y)), peak * .5));
}
