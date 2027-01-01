// @name neon
// @description A neon tube along the border
// @animate active
// @press chroma
vec4 surface(vec2 uv){
  float e=edge(uv); float tube=exp(-pow(abs((e-5.)/1.6),2.)), halo=exp(-abs(e-5.)/7.)*.45;
  float ang=atan(uv.y-.5,uv.x-.5)/6.283+.5; float run=mix(1.,smoothstep(.45,.0,abs(fract(ang-uTime*.6)-.5)),uLoading);
  float flick=1.-uError*.5*step(.6,noise(vec2(uTime*3.,uSeed)));
  float on=.35+.65*max(max(uHover,uFocus),max(uLoading,uError));
  on=max(on,1.6*exp(-uTap.z*3.)*step(uTap.z,2.)); // press: the tube surges
  return vec4(mix(uColor,uDanger,uError),(tube+halo)*on*run*flick);
}
