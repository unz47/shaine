// @name vinyl
// @description Record grooves with a turning highlight
// @animate active
// @press moire
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  vec2 p = px - .5 * uResolution; float d = length(p), th = atan(p.y, p.x), t = uTime * 2.4 * uLoading + (uPointer.x - .5) * 3. * uHover;
  float groove = .45 + .55 * smoothstep(.15, .5, abs(fract(d / 4.5) - .5)), track = smoothstep(1.2, .4, abs(mod(d, 31.) - 15.));
  float shine = pow(abs(cos(th - .5 - t)), 7.) + .5 * pow(abs(cos(th + .9 - t)), 16.);
  float scratch = smoothstep(1.6, .5, abs(p.y - p.x * .35 + 6. * sin(p.x / 60.))) * uError;
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, max(groove * (.15 + (.5 + .2 * uHover) * shine) * (1. - .7 * track), scratch));
}
