// @name brushed
// @description Brushed metal with a moving highlight
// @animate active
// @press slice
vec4 surface(vec2 uv){
  vec2 px=uv*uResolution; float hair=noise(vec2(px.x*.03,px.y*1.7)+uSeed)*.6+noise(vec2(px.x*.2,px.y*2.5))*.4;
  float c=mix(.3,uPointer.x,uHover); c=mix(c,fract(uTime*.5)*1.4-.2,uLoading);
  float hl=exp(-pow(abs((uv.x-c)*3.2),2.));
  float scratch=smoothstep(.04,.0,abs(fract((px.x-px.y)/34.)-.5))*uError;
  return vec4(mix(uColor,uDanger,uError),max(hair*(.25+.6*hl),scratch*.7));
}
