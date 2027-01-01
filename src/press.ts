/**
 * Press effects. Each one is the body of
 *   vec4 pressed(vec2 at, vec2 d, float r, float T)
 * at = CSS px, d = offset from the pressed point, r = its length, T = seconds since the press.
 * S(at) samples the texture, over() lays a color on top, tone(k) walks around uColor,
 * L = size of the component, F = wave front, E = fade to zero before drawing stops.
 */
export const KIT = `
#undef tone
#define tone shaine_tone
#undef S
#define S shaine_S
#undef over
#define over shaine_over
#undef hue
#define hue shaine_hue
#undef turn
#define turn shaine_turn
#undef TAP
#undef L
#undef F
#undef E
// A palette from the component's own color: neighbors on the color wheel, lighter and deeper, and one thin opposite accent
vec3 hue(float a){ vec3 g = vec3(.57735); return uColor*cos(a) + cross(g, uColor)*sin(a) + g*dot(g, uColor)*(1. - cos(a)); }
vec3 tone(float k){ float t = fract(k), w = 6.2832*t, l = cos(w*2.), warm = smoothstep(0., .12, min(uColor.r, uColor.g) - uColor.b);
  vec3 c = hue(mix(.75*sin(w), -.6*abs(sin(w)), warm)); // yellow and orange lean to red, never to green
  c = mix(c, vec3(1.), .42*max(l, 0.)) * (1. - .35*max(-l, 0.));
  c = mix(c, hue(2.7)*1.1, smoothstep(.42, .45, t)*smoothstep(.55, .52, t));
  return mix(clamp(c, 0., 1.), uDanger*(.7 + .5*t), uError); }
vec4 S(vec2 at){ return clamp(surface(at / uResolution), 0., 1.); }
vec4 over(vec4 c, vec3 col, float a){ a = clamp(a, 0., 1.); float o = a + c.a*(1. - a); return vec4((col*a + c.rgb*c.a*(1. - a)) / max(o, 1e-4), o); }
vec2 turn(vec2 v, float a){ float s = sin(a), c = cos(a); return vec2(c*v.x - s*v.y, s*v.x + c*v.y); }
#define TAP (uTap.xy * uResolution)
#define L clamp(length(uResolution) * .55, 60., 340.)
#define F (L * 2.1 * (1. - exp(-T * 2.8)))
#define E smoothstep(1.95, 1.1, T)
`;

export const EFFECTS = {
  none: `return S(at);`,
  // quiet, physical
  dent: `float s = clamp(uResolution.y*.75, 26., 70.), k = exp(-r*r/(s*s));
    return over(S(at + d*k*uPush*1.1), tone(0.), (k*.22 + exp(-pow(abs(r - s*1.15)/(s*.22), 2.))*.2)*uPush);`,
  ripple: `float far = r - T*210., w = exp(-far*far/900.)*exp(-T*2.1);
    return over(S(at + d/r*sin(far/6.)*w*9.), tone(0.), max(cos(far/6.), 0.)*w*.45);`,
  click: `float ring = exp(-pow(abs(r - T*420.)/7., 2.))*exp(-T*6.);
    at += (at - .5*uResolution)*.07*uPush + d/r*ring*5.;
    return over(S(at), tone(0.), ring*.5 + smoothstep(7., 0., edge(at/uResolution))*max(uPush, 0.)*.4);`,
  // ink flowers open in layers
  bloom: `float n = fbm(at/24. + uSeed + T*.5), m = fbm(at/10. - T*.4), q = r + (n - .5)*L*.8 + (m - .5)*16.;
    vec4 c = S(at + d/r*(n - .5)*34.*exp(-T*1.6)*E);
    float k = q/(L*.3) - T*1.7, band = smoothstep(.1, .9, abs(fract(k) - .5)*2.);
    float a = smoothstep(F, F - 20., q)*(.2 + .7*band)*exp(-T*1.3), rim = smoothstep(9., 0., abs(q - F))*exp(-T*1.8);
    return over(c, tone(n*1.5 + k*.22), max(a, rim)*E);`,
  // the face breaks into shards that fly, turn and settle
  shatter: `float s = L/4.4; vec2 g = at/s, id = vec2(0.); float a = 9., b = 9.; vec2 mid = vec2(0.);
    for (int i = 0; i < 9; i++) { vec2 q = floor(g) + vec2(float(i % 3), float(i / 3)) - 1., p = q + vec2(hash(q + 3.), hash(q + 9.)); float l = distance(p, g);
      if (l < a) { b = a; a = l; id = q; mid = p*s; } else b = min(b, l); }
    vec2 out1 = mid - TAP; float far = length(out1) + .01, h = hash(id + 1.), t = T - far/(L*5.);
    float e = smoothstep(0., .07, t)*exp(-max(t, 0.)*2.8)*E;
    vec4 c = S(mid + turn(at - mid, (h - .5)*2.4*e) - out1/far*s*(.5 + h)*e);
    c = over(c, tone(h), e*(.15 + .75*h*h));
    return over(c, tone(.3), smoothstep(.05 + .1*e, .02, b - a)*min(1., e*1.8));`,
  // a vortex winds the texture up, then lets go
  swirl: `float w = exp(-T*1.9)*cos(T*4.2)*smoothstep(0., .12, T);
    vec4 c = S(TAP + turn(d, w*E*5.*exp(-r/(L*.5))));
    float arm = pow(.5 + .5*sin(3.*atan(d.y, d.x) + r/(L*.065) - T*13.), 2.5), a = arm*exp(-r/(L*.75))*exp(-T*1.6)*smoothstep(0., .08, T);
    return over(c, tone(r/L*.8 - T*.6), a*E);`,
  // light splits into a spectrum as it passes
  chroma: `float w = L*.3, x = (r - F)/w, y = (r - F*.55)/(w*.55), g = exp(-x*x), g2 = exp(-y*y);
    vec4 c = S(at - d/r*(g*L*.3 - g2*L*.12)*exp(-T*1.2)*E);
    c = over(c, tone(x*.45 + .1), g*.85*exp(-T*1.1)*E);
    return over(c, tone(.6 - y*.35), g2*.6*exp(-T*1.5)*E);`,
  // two sets of rings slide over each other
  moire: `float p = max(5., L*.05); vec2 o = TAP + turn(vec2(L*.5*T, 0.), T*2.6);
    float v = smoothstep(-.12, .12, sin(r/p*3.1416 - T*9.)*sin(distance(at, o)/p*3.1416));
    return over(S(at), tone(r/L*.5 + T*.3), v*smoothstep(F, F - 12., r)*exp(-T*1.2)*.8*E);`,
  // a kaleidoscope opens and closes
  kaleido: `float R = L*1.5*pow(sin(3.1416*clamp(T/1.6, 0., 1.)), .7), seg = .7854, th = atan(d.y, d.x) + T*1.3; th = abs(mod(th, seg) - seg*.5);
    vec2 q = r*vec2(cos(th), sin(th)); vec4 k = S(TAP + q*.7 + T*8.);
    float v = sin(q.x/(L*.07) - T*8.)*cos(q.y/(L*.045));
    k = over(k, tone(r/L*.9 - T*.5), smoothstep(-.1, .1, v)*.75); k = over(k, tone(r/L + .45), smoothstep(.55, .65, v)*.9);
    float in1 = smoothstep(R, R - 2., r); vec4 c = S(at); return vec4(mix(c.rgb, k.rgb, in1), mix(c.a, k.a, in1));`,
  // slabs slide apart along a diagonal
  slice: `vec2 u = vec2(.94, -.342), n = vec2(.342, .94); float s = L*.13, y = dot(at, n), id = floor(y/s), h = hash(vec2(id, floor(uTap.x*40.)));
    float t = T - abs(y - dot(TAP, n))/(L*4.), e = smoothstep(0., .07, t)*exp(-max(t, 0.)*2.9)*E, m = (h - .5)*L*1.9*e;
    float x = dot(at, u) + m*1.6, k = hash(vec2(id + 7., floor(x/(L*(.16 + .3*h)))));
    return over(S(at + u*m), tone(h*.8 + k*.3), step(.42, k)*min(1., e*1.5)*(.35 + .6*k));`,
  // strokes thrown outward, each with a bead at its tip
  burst: `float n = 30., th = atan(d.y, d.x)/6.2832 + .5, id = floor(th*n), h = hash(vec2(id, floor(uTap.x*60.))), h2 = hash(vec2(id, 5.));
    float tip = L*(.45 + 1.5*h)*(1. - exp(-T*(3. + 2.*h2))), tail = tip*(1. - exp(-T*2.4))*.9, across = abs(fract(th*n) - .5)*r*6.2832/n, w = 1. + 2.4*h2;
    float line = smoothstep(w, w - 1., across)*smoothstep(tail, tail + 6., r)*step(r, tip), bead = smoothstep(w*2. + 1., w*2. - .5, length(vec2(across, r - tip)));
    float x = (r - F)/(L*.12);
    return over(S(at - d/r*exp(-x*x)*14.*exp(-T*2.)), tone(h*.9), max(line, bead)*exp(-T*1.2)*E);`,
  // contour lines rise out of the point like a landscape
  topo: `float h = fbm(at/(L*.22) + uSeed)*1.5 + exp(-r*r/(L*L*.3))*1.9*exp(-T*1.1) - T*.7, k = h*4.5;
    float in1 = smoothstep(F, F - 26., r + (fbm(at/14.) - .5)*30.)*exp(-T*1.1)*E, line = smoothstep(.2, .1, abs(fract(k) - .5));
    vec4 c = over(S(at + (fbm(at/20. + T) - .5)*26.*in1), tone(floor(k + .5)*.13), in1*(.25 + .5*hash(vec2(floor(k + .5), 2.))));
    return over(c, tone(k*.06 + .5), line*in1*1.1);`,
  // circles, quarters and triangles flip up tile by tile
  bauhaus: `float s = max(13., L*.155); vec2 g = at/s, id = floor(g), f = fract(g); vec2 sd = id + floor(uTap.xy*37.);
    float h = hash(sd + 2.), h2 = hash(sd + 11.), t = T - distance((id + .5)*s, TAP)/(L*3.) - h2*.08;
    float pop = smoothstep(0., .13, t)*smoothstep(1.05, .6, t);
    if (h2 > .5) f.x = 1. - f.x; if (fract(h2*4.) > .5) f.y = 1. - f.y;
    float q = h < .34 ? length(f) : h < .56 ? length(f - .5)*2.1 : h < .78 ? f.x + f.y : max(f.x, abs(fract(f.y*2.) - .5)*2.2), shape = smoothstep(pop + .03, pop - .03, q)*step(.001, pop);
    vec4 c = over(S(at), tone(h2 + .4), step(.35, h2)*pop*.35);
    return over(c, tone(hash(sd + 21.)), shape*.95);`,
  // color runs down in heavy drops
  melt: `float n = smoothstep(.1, .9, noise(vec2(at.x/(L*.1) + uSeed, 1.))), e = sin(3.1416*clamp(T/1.7, 0., 1.)), near = exp(-d.x*d.x/(L*L*.5));
    float len = uResolution.y*1.25*near*(.25 + .75*n)*e, y = at.y - len, body = smoothstep(1., -1., y)*step(.01, e);
    vec4 c = S(at - vec2(0., near*n*uResolution.y*.6*e));
    c = over(c, tone(.02 + at.y/uResolution.y*.24), body*.85);
    return over(c, tone(.02), smoothstep(5., 0., abs(y + 4.))*body*.9);`,
  // a drop of glass swells over the point
  lens: `float R = L*1.15*pow(sin(3.1416*clamp(T/1.5, 0., 1.)), .6) + .01, x = r/R, in1 = smoothstep(R, R - 1.5, r);
    vec4 k = S(TAP + d*(.3 + .7*x*x*x)); k = over(k, tone(x*.8 + atan(d.y, d.x)*.1592 + T*.3), .18 + .8*smoothstep(.45, 1., x));
    k = over(k, tone(.5), smoothstep(.07, .03, abs(x - .74))*smoothstep(.1, .9, dot(d/r, vec2(-.6, -.8)))*.9);
    vec4 c = S(at + d/r*smoothstep(R*1.5, R, r)*10.*step(R, r)*step(1., R)); return vec4(mix(c.rgb, k.rgb, in1), mix(c.a, k.a, in1));`,
} as const;

export type Press = keyof typeof EFFECTS;
