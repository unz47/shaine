// @name aurora
// @description Silky bands of light drifting slowly. For hero buttons and cards
// @animate always
// @press ripple
// @param strength 0.75 0 1 light intensity
// @param scale 1.0 0.3 3 band detail
vec4 surface(vec2 uv) {
  vec2 p = uv * uResolution / 90. * scale;
  float t = uTime * (.18 + .9 * uLoading) + uSeed;
  float warp = fbm(p + vec2(t, -t * .6));
  float bands = fbm(vec2(p.x * .5 + warp * 2.4 + t, p.y * 1.6 - t * .4));
  float near = exp(-3. * length((uv - uPointer) * uResolution) / 90.) * uHover;
  float light = smoothstep(.32, .78, bands) + near * .6 + uFocus * .15;
  vec3 warm = uColor.gbr * .5 + uColor * .5;
  vec3 col = mix(uColor, warm, smoothstep(.3, .8, warp));
  col = mix(col, uDanger, uError * .9);
  return vec4(col, light * strength * (.7 + .3 * uHover));
}
