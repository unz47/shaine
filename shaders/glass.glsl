// @name glass
// @description Frosted glass facets
// @animate active
vec4 surface(vec2 uv){
  vec2 px=uv*uResolution, g=px/34.+uSeed, id=floor(g), f=fract(g); float m=9.,m2=9.; vec2 b=id;
  for(int i=0;i<9;i++){ vec2 o=vec2(float(i%3),float(i/3))-1., q=id+o; float d=length(f-o-vec2(hash(q),hash(q+5.))); if(d<m){m2=m;m=d;b=q;} else m2=min(m2,d); }
  float line=smoothstep(.05,.015,m2-m); float tone=hash(b+2.); float lit=smoothstep(.35,.0,abs(tone-fract(uTime*.5)))*uLoading;
  float near=smoothstep(80.,0.,distance(px,uPointer*uResolution))*uHover;
  return vec4(mix(uColor,uDanger,uError),max(tone*.28+near*.3*tone+lit*.4,line*(.3+.55*uError+.25*uHover)));
}
