// @name pixel
// @description Pixels assembling
// @animate active
// @press bauhaus
vec4 surface(vec2 uv){
  vec2 px=uv*uResolution, id=floor(px/7.); float r=hash(id+uSeed); vec2 c=(id+.5)*7.;
  float base=smoothstep(.3,1.3,uv.x+uv.y*.4)*.45; float near=smoothstep(60.,10.,distance(c,uPointer*uResolution))*uHover;
  near=max(near,smoothstep(20., 0., abs(distance(c, uTap.xy * uResolution) - uTap.z * 200.)) * exp(-uTap.z * 1.6)*1.6); // press: a ring of blocks
  float wave=smoothstep(.3,.0,abs(c.x/uResolution.x-fract(uTime*.6)*1.4+.2))*uLoading;
  float glitch=uError*step(.7,hash(id+floor(uTime*2.5)));
  float p=step(r,clamp(base+near*.7+wave*.8+glitch*.5,0.,1.)); vec2 f=abs(fract(px/7.)-.5);
  return vec4(mix(uColor,uDanger,uError),p*step(max(f.x,f.y),.43)*(.45+.4*r));
}
