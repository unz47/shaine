// @name maze
// @description An endless maze whose walls turn while loading
// @animate active
// @press kaleido
vec4 surface(vec2 uv) {
  vec2 px = uv * uResolution;
  float near = smoothstep(70., 0., distance(px, uPointer * uResolution)) * uHover;
  vec2 g = px / 15., id = floor(g), f = fract(g) - .5; float r = hash(id + floor(uSeed));
  float turn = step(.5, r) + uLoading * smoothstep(.2, .8, fract(uTime * .7 + r)) + near;
  float th = turn * 1.5708 + .7854 , d = abs(dot(f, vec2(cos(th), sin(th))));
  float wall = smoothstep(.15, .08, d);
  float gap = step(.6, hash(id + 4.)) * uError;
  vec3 col = mix(uColor, uDanger, uError);
  return vec4(col, max(wall * (.4 + .3 * near + .15 * uLoading) * (1. - gap), gap * .4));
}
