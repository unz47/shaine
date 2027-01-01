// @name holo
// @description Holographic foil that shifts with the pointer
// @animate active
// @press chroma
vec4 surface(vec2 uv){
  vec2 px=uv*uResolution; float ang=dot(uv,vec2(1.4,.8))+(uPointer.x-uPointer.y)*.8*uHover+uTime*.5*uLoading+noise(px/40.+uSeed)*.4;
  vec3 rb=.5+.5*cos(6.283*(ang+vec3(0.,.33,.67))); vec3 col=mix(uColor,rb,.55);
  float gr=.75+.25*sin((px.x+px.y)*.9);
  return vec4(mix(col,uDanger,uError*.9),(.28+.35*max(uHover,uLoading)+.2*uError)*gr);
}
