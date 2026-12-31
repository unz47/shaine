// @name liquid
// @description Blobs that merge with the pointer
// @animate always
// @press ripple
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  float sum = 0., t = uTime * (.35 + 1.1 * uLoading), m = uResolution.y;
  for (int i = 0; i < 6; i++) {
  float k = float(i) + floor(uSeed); vec2 c = vec2(.5 + .5 * sin(t * (.5 + .13 * hash(vec2(k, 1.))) + k * 2.1), .5 + .45 * sin(t * .9 + k * 3.7)) * uResolution;
  float r = m * (.16 + .12 * hash(vec2(k, 4.))); sum += r * r / (dot(px - c, px - c) + 1.);
  }
  vec2 d = px - uPointer * uResolution; sum += uHover * m * m * .06 / (dot(d, d) + 1.);
  sum += (noise(px / 6. + uTime * 2.) - .5) * uError * .7;
  float body = smoothstep(.94, 1.06, sum), rim = body * smoothstep(1.7, 1., sum);
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, body * .3 + rim * .32 + smoothstep(.45, .95, sum) * .1);
}
