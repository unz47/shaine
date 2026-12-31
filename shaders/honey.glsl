// @name honey
// @description Honey dripping from the top edge
// @animate active
// @press dent
vec4 surface(vec2 uv){
  vec2 px=uv*uResolution; float n=noise(vec2(px.x/19.+uSeed,uTime*.15))+.5*noise(vec2(px.x/8.,uSeed));
  float len=uResolution.y*(.12+.3*n*(.5+.9*uHover)+uLoading*(.25+.25*sin(uTime*1.6+px.x/30.)));
  float body=smoothstep(len+1.,len-1.,px.y); float rim=smoothstep(7.,0.,len-px.y)*body;
  float shine=smoothstep(2.,.0,abs(px.y-len*.45))*body*.3;
  return vec4(mix(uColor,uDanger,uError),body*.55+rim*.3+shine);
}
