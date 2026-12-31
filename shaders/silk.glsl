// @name silk
// @description Silk folds moving in a light wind
// @animate always
// @press ripple
vec4 surface(vec2 uv){
  vec2 px=uv*uResolution; float t=uTime*(.35+1.2*uLoading);
  float bend=sin(px.y/38.+t)*10.+(uPointer.x-.5)*30.*uHover;
  float f=sin((px.x+bend)/17.+sin(px.x/53.-t*.7)*2.);
  float fold=pow(.5+.5*f,2.5);
  fold=mix(fold,step(.5,fract((px.x+px.y)/9.)),uError*.5);
  return vec4(mix(uColor,uDanger,uError),fold*(.45+.3*uHover));
}
