// @name glass
// @description Frosted glass facets
// @animate active
// @press shatter
vec4 surface(vec2 uv){
  vec2 px=uv*uResolution, g=px/34.+uSeed, id=floor(g), f=fract(g); float m=9.,m2=9.; vec2 b=id;
  for(int i=0;i<9;i++){ vec2 o=vec2(float(i%3),float(i/3))-1., q=id+o; float d=length(f-o-vec2(hash(q),hash(q+5.))); if(d<m){m2=m;m=d;b=q;} else m2=min(m2,d); }
  float line=smoothstep(.05,.015,m2-m); float tone=hash(b+2.); float lit=smoothstep(.35,.0,abs(tone-fract(uTime*.5)))*uLoading;
  float near=smoothstep(80.,0.,distance(px,uPointer*uResolution))*uHover;
  // press: cracks shoot out from the point, then heal
  vec2 td=px-uTap.xy*uResolution; float tr=length(td), th=atan(td.y,td.x)+noise(td/11.)*.5, ray=abs(fract(th*1.4324)-.5);
  float shot=smoothstep(1.6,.5,(.5-ray)*tr/1.4324)*smoothstep(uTap.z*700.,uTap.z*700.-20.,tr)*smoothstep(95.,30.,tr)*smoothstep(1.5,.5,uTap.z); line=max(line,0.);
  return vec4(mix(uColor,uDanger,uError),max(tone*.28+near*.3*tone+lit*.4,max(shot*.9,line*(.3+.55*uError+.25*uHover))));
}
