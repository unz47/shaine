// @name frost
// @description Frost creeping in from the edges
// @animate active
// @press shatter
vec4 surface(vec2 uv){
  vec2 px=uv*uResolution; float e=edge(uv);
  float cr=1.-abs(2.*fbm(px/9.+uSeed)-1.); cr=pow(cr,3.);
  float reach=10.+22.*max(uHover,uFocus)+30.*uLoading*(.6+.4*sin(uTime*2.));
  float m=smoothstep(reach,0.,e+(fbm(px/14.)-.5)*18.);
  float crack=smoothstep(.06,.0,abs(noise(px/22.+uSeed)-.5))*uError;
  return vec4(mix(uColor,uDanger,uError),max(m*(.25+.75*cr),crack*.8));
}
