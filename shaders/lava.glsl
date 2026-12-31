// @name lava
// @description Cooling lava with glowing cracks
// @animate always
// @press ripple
vec4 surface(vec2 uv){
  vec2 px=uv*uResolution/28.; float t=uTime*(.08+.35*uLoading);
  float w=fbm(px+vec2(t,-t)); float v=abs(fbm(px*1.3+w*1.6+uSeed+t)-.5);
  float crack=smoothstep(.09,.0,v); float glow=smoothstep(.25,.0,v)*.35;
  float heat=.45+.55*max(uHover,uLoading);
  return vec4(mix(uColor,uDanger,uError),(crack+glow)*heat);
}
