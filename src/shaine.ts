/**
 * Shaine: put a GLSL shader on any UI component, from any UI library.
 *
 *   <button mat-flat-button shaine="aurora">Send</button>
 *
 * - One WebGL context per page. Each component gets a small 2D canvas that receives the result.
 * - The canvas sits above the background and below the text. It never touches clicks or focus.
 * - Component states (hover, focus, loading, error...) arrive as shared 0..1 uniforms.
 * - Painted colors are corrected towards a 4.5:1 contrast with the text.
 * - Nothing is drawn while nothing moves (except with @animate always).
 */

export type Animate = "active" | "always";
/** How the surface answers a press: soft, liquid, hard, or not at all. */
export type Press = "dent" | "ripple" | "click" | "none";
const PRESS: Press[] = ["none", "dent", "ripple", "click"];
export interface Param { name: string; default: number; min: number; max: number; description: string }
/** A state of your own: u<Name> eases to 1 while the component matches the selector. */
export interface CustomState { name: string; selector: string }
export interface ShaderInfo { name: string; description: string; animate: Animate; press: Press; params: Param[]; states: CustomState[]; source: string }
export interface CheckResult { ok: boolean; errors: { line: number; message: string }[]; info: ShaderInfo }
export type State = "hover" | "focus" | "press" | "loading" | "error" | "disabled";

const STATES: State[] = ["hover", "focus", "press", "loading", "error", "disabled"];
/** shaine="..." is the short form. data-shaine="..." always works too, for tools that insist on valid HTML. */
const attr = (el: Element, key = "") => el.getAttribute("shaine" + key) ?? el.getAttribute("data-shaine" + key);
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** How each library marks its states. Library differences live here and in the tables below. */
const DETECT: Partial<Record<State, string>> = {
  loading: '[aria-busy="true"],[data-loading]:not([data-loading="false"]),[data-pending]:not([data-pending="false"]),'
    + '.is-loading,.ant-btn-loading,.p-button-loading,.MuiButton-loading,.v-btn--loading,.q-btn__content--hidden,wa-button[loading],[tuibutton]._loading',
  error: '[aria-invalid="true"],[data-invalid]:not([data-invalid="false"]),[data-user-invalid],'
    + '.is-invalid,.is-error,.mat-form-field-invalid,.p-invalid,.Mui-error,.v-input--error,.q-field--error,.tui-invalid,.input-error,[class*="-status-error"],.ion-invalid.ion-touched,.ng-invalid.ng-touched',
  disabled: ':disabled,[aria-disabled="true"],[data-disabled]:not([data-disabled="false"])',
};
/** Exceptions for components whose surface cannot be found from how they look. */
const TARGETS: [host: string, surface: string][] = [
  ["mat-form-field", ".mat-mdc-text-field-wrapper"],
  [".MuiFormControl-root", ".MuiInputBase-root"],
  [".v-input", ".v-field"],
];
/** Visible frame around an input, for libraries that forward attributes to the inner input. */
const FRAMES = ".v-field,.el-input__wrapper,.q-field__control,.ant-input-affix-wrapper,.MuiInputBase-root,.mat-mdc-text-field-wrapper,tui-textfield";
/** Outer element that carries the error class. */
const FIELDS = ".v-input,.el-form-item,.q-field,mat-form-field,tui-textfield";
/** Elements that cannot have children. The canvas goes next to them and blends on top. */
const VOID = new Set(["INPUT", "TEXTAREA", "SELECT", "IMG", "VIDEO"]);

const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

const PRELUDE = `#version 300 es
precision highp float;
uniform vec2 uResolution;   // component size in CSS px
uniform float uDpr, uTime, uSeed, uRadius;
uniform vec2 uPointer;      // pointer, 0..1, origin top left
uniform vec3 uTap;          // xy = last press (0..1), z = seconds since
uniform float uHover, uFocus, uPress, uLoading, uError, uDisabled;
uniform vec3 uColor, uDanger, uInk, uBase;
uniform float uGuard, uPush, uFeel;
out vec4 shaineOut;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for(int i=0;i<4;i++){ v += a*noise(p); p = p*2.03 + 17.; a *= .5; } return v; }
float edge(vec2 uv){ vec2 h = uResolution*.5, q = abs(uv*uResolution - h) - h + uRadius;
  return -(length(max(q, 0.)) + min(max(q.x, q.y), 0.) - uRadius); }
`;
const POSTLUDE = `
vec3 shaineLin(vec3 c){ return mix(c/12.92, pow((c+.055)/1.055, vec3(2.4)), step(.04045, c)); }
vec3 shaineGam(vec3 c){ return mix(c*12.92, 1.055*pow(c, vec3(1./2.4))-.055, step(.0031308, c)); }
// Keep the painted color at 4.5:1 or better against the text color
vec3 shaineLegible(vec3 c){
  vec3 w = vec3(.2126, .7152, .0722), l = shaineLin(c);
  float ink = dot(shaineLin(uInk), w), y = dot(l, w);
  if (ink > .18) { float top = max((ink+.05)/4.6-.05, 0.); if (y > top) l *= top/y; }
  else { float low = min(4.6*(ink+.05)-.05, 1.); if (y < low) {
    l *= min(low/max(y, 1e-4), 1./max(max(l.r, l.g), max(l.b, 1e-4))); y = dot(l, w); // brighten without losing saturation first
    if (y < low) l = mix(l, vec3(1.), (low-y)/max(1.-y, 1e-4)); } }
  return shaineGam(clamp(l, 0., 1.));
}
void main(){
  vec2 uv = gl_FragCoord.xy / (uResolution * uDpr); uv.y = 1. - uv.y;
  // Press: bend the texture itself around the pressed point, then add a little light
  vec2 at = uv * uResolution, d = at - uTap.xy * uResolution; float r = length(d) + .01, age = uTap.z, lit = 0.;
  if (uFeel > 2.5) { // click: the whole face drops a step, a thin fast ring runs outward
    at += (at - .5 * uResolution) * .07 * uPush;
    float ring = exp(-pow(abs(r - age * 420.) / 7., 2.)) * exp(-age * 6.);
    at += d / r * ring * 5.;
    lit = ring * .5 + smoothstep(7., 0., edge(uv)) * max(uPush, 0.) * .4;
  } else if (uFeel > 1.5) { // ripple: waves travel out and refract what is under them
    float far = r - age * 210., w = exp(-far * far / 900.) * exp(-age * 2.1);
    at += d / r * sin(far / 6.) * w * 9.;
    lit = max(cos(far / 6.), 0.) * w * .45;
  } else if (uFeel > .5) { // dent: sinks under the finger and springs back
    float s = clamp(uResolution.y * .75, 26., 70.), k = exp(-r * r / (s * s));
    at += d * k * uPush * 1.1;
    lit = (k * .22 + exp(-pow(abs(r - s * 1.15) / (s * .22), 2.)) * .2) * uPush;
  }
  vec4 c = clamp(surface(at / uResolution), 0., 1.);
  float add = clamp(lit, 0., 1.) * (1. - c.a), all = c.a + add;
  if (all > 0.) c = vec4(mix(c.rgb, mix(uColor, uDanger, uError), add / all), all);
  if (uGuard > .5) c.rgb = shaineLegible(c.rgb);
  c.a *= 1. - .7 * uDisabled;
  shaineOut = vec4(c.rgb * c.a, c.a);
}`;

const STATE = /^[ \t]*\/\/[ \t]*@state[ \t]+([a-z][a-z0-9]*)[ \t]+(\S.*)$/gm;

/** Read name, description and parameters from the header comments. */
export function parse(source: string): ShaderInfo {
  const tag = (t: string) => source.match(new RegExp(`^\\s*//\\s*@${t}\\s+(.+)$`, "m"))?.[1].trim();
  const params: Param[] = [];
  const re = /^[ \t]*\/\/[ \t]*@param[ \t]+([a-z][a-z0-9]*)[ \t]+(-?[\d.]+)[ \t]+(-?[\d.]+)[ \t]+(-?[\d.]+)[ \t]*(.*)$/gm;
  for (const m of source.matchAll(re))
    params.push({ name: m[1], default: +m[2], min: +m[3], max: +m[4], description: m[5].trim() });
  const states: CustomState[] = [];
  for (const m of source.matchAll(STATE)) states.push({ name: m[1], selector: m[2].trim() });
  return {
    name: tag("name") ?? "untitled",
    description: tag("description") ?? "",
    animate: tag("animate") === "always" ? "always" : "active",
    press: PRESS.includes(tag("press") as Press) ? tag("press") as Press : "dent",
    params, states, source,
  };
}

interface Compiled { built: boolean; info: ShaderInfo; program?: WebGLProgram; loc: Map<string, WebGLUniformLocation | null>; errors: CheckResult["errors"] }
interface Inst {
  el: HTMLElement; surface: HTMLElement; canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D;
  shader: string; now: Record<string, number>; goal: Record<string, number>;
  pointer: [number, number]; aim: [number, number]; tap: [number, number]; tapAt: number;
  push: number; speed: number; visible: boolean; awake: boolean; seed: number; w: number; h: number; radius: number;
  colors: Record<"uColor" | "uDanger" | "uInk" | "uBase", number[]>; stop: () => void; read: () => void;
}

export class Shaine {
  private shaders = new Map<string, Compiled>();
  private items = new Map<HTMLElement, Inst>();
  private glCanvas?: HTMLCanvasElement;
  private gl?: WebGL2RenderingContext | null;
  private raf = 0;
  private last = 0;
  private clock = 0;
  private scanQueued = false;
  private paint?: CanvasRenderingContext2D;
  private colorCache = new Map<string, number[]>();
  private alpha = new Map<string, number>();
  private waiting = new Set<Element>();
  private bySurface = new WeakMap<Element, Inst>();
  private resize?: ResizeObserver;
  private sight?: IntersectionObserver;
  private dom?: MutationObserver;
  private calm?: MediaQueryList;
  /** For measuring. frames counts one draw of one component. */
  readonly stats = { frames: 0, ms: 0 };

  /**
   * Register a shader. The same name replaces the old one, live.
   * A new one is compiled when it is first drawn, or when you read ok or errors. Registering many stays cheap.
   */
  register(source: string): CheckResult {
    const c = this.prepare(source), self = this;
    if (!c.errors.length && !this.shaders.has(c.info.name)) {
      this.shaders.set(c.info.name, c);
      this.items.forEach(i => { if (i.shader === c.info.name) i.read(); });
      return {
        get ok() { return !self.build(c).errors.length; },
        get errors() { return self.build(c).errors; },
        info: c.info,
      };
    }
    this.build(c);
    const old = this.shaders.get(c.info.name);
    if (!c.errors.length || !old) {
      if (old?.program) this.gl?.deleteProgram(old.program);
      this.shaders.set(c.info.name, c);
    } else if (c.program) this.gl?.deleteProgram(c.program);
    if (c.errors.length && c.built) console.warn(`[shaine] "${c.info.name}"`, c.errors);
    this.items.forEach(i => { if (i.shader === c.info.name) i.read(); });
    return { ok: !c.errors.length, errors: c.errors, info: c.info };
  }

  /** Compile without registering. Line numbers match the given source. */
  check(source: string): CheckResult {
    const c = this.build(this.prepare(source), true);
    if (c.program) this.gl?.deleteProgram(c.program);
    return { ok: !c.errors.length, errors: c.errors, info: c.info };
  }

  /** Registered shaders and their parameters, handy as context for an AI. */
  catalog(): Omit<ShaderInfo, "source">[] {
    return [...this.shaders.values()].map(({ info: { source: _, ...rest } }) => rest);
  }

  /** Start watching the page. From here on, just add or remove the shaine attribute. */
  start(): this {
    if (typeof document === "undefined" || this.dom) return this;
    this.calm = matchMedia("(prefers-reduced-motion: reduce)");
    this.calm.addEventListener("change", () => this.wakeAll());
    this.resize = new ResizeObserver(es => es.forEach(e => {
      if (this.waiting.has(e.target)) this.queueScan(); else this.wake(this.bySurface.get(e.target));
    }));
    this.sight = new IntersectionObserver(es => es.forEach(e => {
      const i = this.bySurface.get(e.target);
      if (i) { i.visible = e.isIntersecting; if (i.visible) this.wake(i); }
    }), { rootMargin: "50px" });
    this.dom = new MutationObserver(ms => {
      if (ms.some(m => m.type === "attributes" && (m.target === document.documentElement || m.target === document.body))) this.wakeAll();
      this.queueScan();
    });
    this.dom.observe(document.documentElement, {
      childList: true, subtree: true, attributes: true,
      attributeFilter: ["shaine", "shaine-target", "data-shaine", "data-shaine-target", "data-theme", "class"],
    });
    this.scan();
    return this;
  }

  stop(): void {
    this.dom?.disconnect(); this.resize?.disconnect(); this.sight?.disconnect();
    this.dom = undefined;
    [...this.items.keys()].forEach(el => this.detach(el));
    cancelAnimationFrame(this.raf); this.raf = 0;
  }

  // ---------- attaching ----------

  private queueScan() {
    if (this.scanQueued) return;
    this.scanQueued = true;
    requestAnimationFrame(() => { this.scanQueued = false; if (this.dom) this.scan(); });
  }

  private scan() {
    const found = new Set(document.querySelectorAll<HTMLElement>("[shaine],[data-shaine]"));
    for (const [el, i] of [...this.items]) {
      const target = attr(el, "-target") ?? undefined;
      const moved = !i.surface.isConnected || (!!target && this.find(el, target) !== i.surface);
      if (!found.has(el) || !attr(el) || moved) { this.detach(el); continue; }
      if (i.shader !== attr(el)) { i.shader = attr(el)!; i.read(); }
      // put it back if a framework re-render removed it
      if (!i.canvas.isConnected) { this.place(i.surface, i.canvas); this.wake(i); }
    }
    found.forEach(el => { if (attr(el) && !this.items.has(el)) this.attach(el); });
  }

  /** Find the element that is actually painted, looking into open shadow roots too. */
  private find(el: HTMLElement, target?: string): HTMLElement | null {
    const inside = (sel: string) => el.querySelector<HTMLElement>(sel) ?? el.shadowRoot?.querySelector<HTMLElement>(sel) ?? null;
    if (target) return el.matches(target) ? el : inside(target);
    if (getComputedStyle(el).display !== "contents" && !(el.offsetWidth && el.offsetHeight)) return null; // not laid out yet
    if (el.shadowRoot && !el.shadowRoot.querySelector(":not(style,link)")) return null;
    if (VOID.has(el.tagName)) return el.closest<HTMLElement>(FRAMES) ?? el;
    for (const [host, sel] of TARGETS) if (el.matches(host)) return inside(sel);
    const queue: HTMLElement[] = [el];
    for (let n = 0; queue.length && n < 60; n++) {
      const x = queue.shift()!;
      const big = x.offsetWidth >= el.offsetWidth * .5 && x.offsetHeight >= Math.min(24, el.offsetHeight * .5);
      if (x !== el && !big && getComputedStyle(x).display !== "contents") continue;
      if (this.painted(x)) return x;
      queue.push(...([...(x.shadowRoot?.children ?? []), ...x.children].filter(c => c instanceof HTMLElement && c.dataset.shaineCanvas === undefined) as HTMLElement[]));
    }
    return el;
  }

  private painted(x: HTMLElement): boolean {
    const c = getComputedStyle(x);
    if (c.display === "contents" || c.visibility === "hidden" || +c.opacity < .2) return false;
    const solid = (v: string) => { this.rgb(v); return this.alpha.get(v)! > 0; };
    return VOID.has(x.tagName) || c.backgroundImage !== "none" || solid(c.backgroundColor)
      || (parseFloat(c.borderTopWidth) > 0 && c.borderTopStyle !== "none" && solid(c.borderTopColor)) || c.boxShadow !== "none";
  }

  private place(surface: HTMLElement, canvas: HTMLCanvasElement) {
    if (VOID.has(surface.tagName)) surface.after(canvas);
    else surface.prepend(canvas);
  }

  private attach(el: HTMLElement) {
    const target = attr(el, "-target") ?? undefined;
    const surface = this.find(el, target);
    if (!surface) { this.waiting.add(el); this.resize?.observe(el); return; } // picked up once it has a size
    if (this.waiting.delete(el)) this.resize?.unobserve(el);
    const over = VOID.has(surface.tagName);
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.dataset.shaineCanvas = "";
    canvas.style.cssText = "position:absolute;pointer-events:none;margin:0;padding:0;border:0;max-width:none;" +
      // some libraries hide every child while loading
      "display:block!important;opacity:1!important;visibility:visible!important;transform:none;transition:none;" +
      (over ? "" : "inset:0;width:100%;height:100%;border-radius:inherit;z-index:-1;");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const before = { position: surface.style.position, isolation: surface.style.isolation };
    if (!over) {
      if (getComputedStyle(surface).position === "static") surface.style.position = "relative";
      surface.style.isolation = "isolate"; // keeps z-index:-1 inside the component
    }
    this.place(surface, canvas);

    const zero = () => Object.fromEntries(STATES.map(s => [s, 0])) as Record<string, number>;
    const i: Inst = {
      el, surface, canvas, ctx, shader: attr(el)!, now: zero(), goal: zero(),
      pointer: [.5, .5], aim: [.5, .5], tap: [.5, .5], tapAt: -1e4,
      push: 0, speed: 0, visible: !this.sight, awake: true, seed: Math.random() * 100, w: 0, h: 0, radius: 0,
      colors: { uColor: [0, 0, 0], uDanger: [0, 0, 0], uInk: [0, 0, 0], uBase: [0, 0, 0] }, stop: () => {}, read: () => {},
    };

    const field = surface.closest(FIELDS);
    // Large containers such as cards must not take a child's error or loading for their own
    const has = (sel: string) => el.matches(sel) || surface.matches(sel) || !!field?.matches(sel) || !!el.shadowRoot?.querySelector(sel)
      || ((surface.offsetHeight <= 90 || el.matches(FIELDS)) && !!el.querySelector(sel));
    const off = new AbortController();
    const on = (t: string, f: (e: any) => void) => surface.addEventListener(t, f, { signal: off.signal, passive: true });
    const at = (e: PointerEvent): [number, number] => {
      const r = surface.getBoundingClientRect();
      return [(e.clientX - r.left) / (r.width || 1), (e.clientY - r.top) / (r.height || 1)];
    };
    const set = (s: State, v: boolean) => { i.goal[s] = +v; this.wake(i); };
    on("pointerenter", e => { i.aim = at(e); if (i.now.hover < .05) i.pointer = [...i.aim]; if (e.pointerType !== "touch") set("hover", true); });
    on("pointermove", e => { i.aim = at(e); this.wake(i); });
    on("pointerleave", () => { set("hover", false); set("press", false); });
    // Pressing a button inside a card is not pressing the card
    const inner = (e: Event) => { const b = (e.target as Element).closest?.("button,a,[shaine],[data-shaine]"); return surface.offsetHeight > 90 && !!b && b !== surface && surface.contains(b); };
    on("pointerdown", e => { if (inner(e)) return; i.tap = at(e); i.tapAt = this.clock; set("press", true); });
    on("pointerup", () => set("press", false));
    on("pointercancel", () => set("press", false));
    on("keydown", e => {
      if ((e.key === "Enter" || e.key === " ") && !e.repeat && surface.tagName === "BUTTON") {
        i.tap = [.5, .5]; i.tapAt = this.clock; set("press", true);
      }
    });
    on("keyup", () => set("press", false));
    const focus = () => set("focus", has(":focus-visible"));
    on("focusin", focus); on("focusout", () => { set("press", false); requestAnimationFrame(focus); });

    const read = () => {
      for (const [s, sel] of Object.entries(DETECT) as [State, string][]) i.goal[s] = +has(sel);
      const own = this.shaders.get(i.shader)?.info.states ?? [];
      for (const c of own) { try { i.goal[c.name] = +has(c.selector); } catch { i.goal[c.name] = 0; } i.now[c.name] ??= 0; }
      if (i.goal.loading) i.goal.disabled = 0; // many libraries disable a loading button; do not dim it
      this.wake(i);
    };
    const watch = new MutationObserver(ms => { if (el.shadowRoot && ms.some(m => m.type === "childList")) this.queueScan(); read(); });
    // No attributeFilter: shader parameters can be added at any time
    const what: MutationObserverInit = { attributes: true, subtree: true, childList: true };
    watch.observe(el, what);
    if (field && field !== el) watch.observe(field, { attributes: true, attributeFilter: ["class"] });
    if (el.shadowRoot) watch.observe(el.shadowRoot, what);
    this.resize?.observe(surface); this.sight?.observe(surface);
    this.bySurface.set(surface, i);
    i.stop = () => {
      off.abort(); watch.disconnect(); this.resize?.unobserve(surface); this.sight?.unobserve(surface);
      canvas.remove(); this.bySurface.delete(surface);
      if (!over) Object.assign(surface.style, before);
    };
    i.read = read;
    this.items.set(el, i);
    read();
    // Web components get their content once defined. Angular selectors never resolve here, which is harmless
    if (el.matches(":not(:defined)")) customElements.whenDefined(el.localName).then(() => { if (this.items.get(el) === i) { this.detach(el); this.queueScan(); } });
  }

  private detach(el: HTMLElement) { this.items.get(el)?.stop(); this.items.delete(el); }

  // ---------- drawing ----------

  private context(): WebGL2RenderingContext | null {
    if (this.gl !== undefined) return this.gl;
    if (typeof document === "undefined") return null;
    const c = (this.glCanvas = document.createElement("canvas"));
    const gl = (this.gl = c.getContext("webgl2", { premultipliedAlpha: true, antialias: false }));
    if (!gl) { console.info("[shaine] WebGL2 is unavailable, components keep their normal look"); return null; }
    this.quad(gl);
    c.addEventListener("webglcontextlost", e => e.preventDefault());
    c.addEventListener("webglcontextrestored", () => {
      this.quad(gl);
      for (const [n, s] of this.shaders) this.shaders.set(n, this.prepare(s.info.source));
      this.wakeAll();
    });
    return gl;
  }

  private quad(gl: WebGL2RenderingContext) {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  }

  /** Read the header and find the mistakes that need no GPU. */
  private prepare(source: string): Compiled {
    const info = parse(source);
    const out: Compiled = { built: false, info, loc: new Map(), errors: [] };
    if (!/\bvec4\s+surface\s*\(/.test(source)) {
      out.errors.push({ line: 1, message: "define vec4 surface(vec2 uv)" });
      return out;
    }
    for (const m of source.matchAll(STATE)) {
      const line = source.slice(0, m.index).split("\n").length;
      if ((STATES as string[]).includes(m[1])) out.errors.push({ line, message: `@state ${m[1]} is built in, pick another name` });
      else if (typeof document !== "undefined") try { document.createDocumentFragment().querySelector(m[2].trim()); }
        catch { out.errors.push({ line, message: `@state ${m[1]}: "${m[2].trim()}" is not a valid CSS selector` }); }
    }
    return out;
  }

  /** Compile once. */
  private build(out: Compiled, quiet = false): Compiled {
    if (out.built) return out;
    out.built = true;
    const { info } = out, gl = out.errors.length ? null : this.context();
    if (!gl) return out;
    const params = info.params.map(p => `uniform float ${p.name};`).concat(info.states.map(c => `uniform float u${cap(c.name)};`)).join("\n");
    const make = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const vs = make(gl.VERTEX_SHADER, VERT);
    const fs = make(gl.FRAGMENT_SHADER, `${PRELUDE}${params}\n#line 1\n${info.source}\n${POSTLUDE}`);
    const program = gl.createProgram()!;
    gl.attachShader(program, vs); gl.attachShader(program, fs);
    gl.bindAttribLocation(program, 0, "p");
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const log = gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(program) || "compilation failed";
      for (const m of log.matchAll(/ERROR:\s*\d+:(\d+):\s*(.+)/g)) out.errors.push({ line: +m[1], message: m[2] });
      if (!out.errors.length) out.errors.push({ line: 1, message: log.trim() });
      gl.deleteProgram(program);
    } else out.program = program;
    gl.deleteShader(vs); gl.deleteShader(fs);
    if (out.errors.length && !quiet && this.shaders.get(info.name) === out) console.warn(`[shaine] "${info.name}"`, out.errors);
    return out;
  }

  private wake(i?: Inst) { if (!i) return; i.awake = true; if (!this.raf) { this.last = 0; this.raf = requestAnimationFrame(this.frame); } }
  private wakeAll() { this.items.forEach(i => this.wake(i)); }

  private frame = (t: number) => {
    this.raf = 0;
    const start = performance.now();
    const dt = this.last ? Math.min((t - this.last) / 1000, .1) : 1 / 60;
    this.last = t; this.clock += dt;
    let busy = false;
    const todo: Inst[] = [];
    // read everything first to avoid layout thrashing
    for (const i of this.items.values()) if (i.awake && i.visible) { this.measure(i); todo.push(i); }
    for (const i of todo) { i.awake = this.step(i, dt); this.draw(i); busy ||= i.awake; }
    this.stats.ms = performance.now() - start;
    if (busy && !this.raf) this.raf = requestAnimationFrame(this.frame);
  };

  private measure(i: Inst) {
    const s = i.surface, css = getComputedStyle(s);
    // clientWidth of an input may exclude padding, so derive the size from the borders
    const px = (v: string) => parseFloat(v) || 0;
    const bl = px(css.borderLeftWidth), bt = px(css.borderTopWidth);
    i.w = s.offsetWidth - bl - px(css.borderRightWidth); i.h = s.offsetHeight - bt - px(css.borderBottomWidth);
    i.radius = Math.min(parseFloat(css.borderTopLeftRadius) || 0, i.w / 2, i.h / 2);
    i.colors.uInk = this.rgb(css.color);
    i.colors.uBase = this.rgb(css.backgroundColor);
    i.colors.uColor = this.rgb(css.getPropertyValue("--shaine-color").trim() || css.color);
    i.colors.uDanger = this.rgb(css.getPropertyValue("--shaine-danger").trim() || "#d92d20");
    if (VOID.has(s.tagName)) Object.assign(i.canvas.style, {
      left: s.offsetLeft + bl + "px", top: s.offsetTop + bt + "px",
      width: i.w + "px", height: i.h + "px", borderRadius: css.borderRadius,
      mixBlendMode: i.colors.uInk[1] < .5 ? "multiply" : "screen",
    });
  }

  /** Ease states towards their goals. True while still moving. */
  private step(i: Inst, dt: number): boolean {
    const calm = this.calm?.matches, k = calm ? 1 : 1 - Math.exp(-dt * 10);
    let moving = false, active = false;
    for (const s in i.now) {
      const d = i.goal[s] - i.now[s];
      if (Math.abs(d) < .003) i.now[s] = i.goal[s]; else { i.now[s] += d * k; moving = true; }
      // Lasting states (disabled, your own) must not keep the animation running
      if (s !== "disabled" && (STATES as string[]).includes(s) && i.now[s] > 0) active = true;
    }
    for (const a of [0, 1] as const) {
      const d = i.aim[a] - i.pointer[a];
      if (Math.abs(d) < .002) i.pointer[a] = i.aim[a]; else { i.pointer[a] += d * k; moving = true; }
    }
    // The press is a spring: quick down, a small overshoot on the way back. Short taps still get a full push
    const goal = Math.max(i.goal.press, +(!calm && this.clock - i.tapAt < .1));
    if (calm) { i.push = goal; i.speed = 0; }
    else for (let n = 0, h = dt / 4; n < 4; n++) { i.speed += ((goal - i.push) * 520 - i.speed * 22) * h; i.push += i.speed * h; }
    if (Math.abs(goal - i.push) + Math.abs(i.speed) * .02 > .004) moving = true; else { i.push = goal; i.speed = 0; }
    if (calm) return moving;
    const always = this.shaders.get(i.shader)?.info.animate === "always";
    return moving || active || always || this.clock - i.tapAt < 2;
  }

  private draw(i: Inst) {
    const sh = this.shaders.get(i.shader), gl = this.context();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(i.w * dpr), h = Math.round(i.h * dpr);
    if (!w || !h) return;
    if (i.canvas.width !== w || i.canvas.height !== h) { i.canvas.width = w; i.canvas.height = h; }
    else i.ctx.clearRect(0, 0, w, h);
    if (!gl || !sh || gl.isContextLost() || !this.build(sh).program) return;
    const program = sh.program!;
    const c = this.glCanvas!;
    if (c.width < w || c.height < h) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); }
    gl.viewport(0, 0, w, h);
    gl.useProgram(program);
    const u = (n: string) => { if (!sh.loc.has(n)) sh.loc.set(n, gl.getUniformLocation(program, n)); return sh.loc.get(n)!; };
    const calm = this.calm?.matches;
    gl.uniform2f(u("uResolution"), w / dpr, h / dpr);
    gl.uniform1f(u("uDpr"), dpr);
    gl.uniform1f(u("uTime"), calm ? 0 : this.clock);
    gl.uniform1f(u("uSeed"), i.seed);
    gl.uniform1f(u("uRadius"), i.radius);
    gl.uniform1f(u("uPush"), i.push);
    const feel = PRESS.indexOf(attr(i.el, "-press") as Press);
    gl.uniform1f(u("uFeel"), feel < 0 ? PRESS.indexOf(sh.info.press) : feel);
    // over an input, multiply/screen blending protects the text
    gl.uniform1f(u("uGuard"), attr(i.el, "-contrast") === "off" || VOID.has(i.surface.tagName) ? 0 : 1);
    gl.uniform2f(u("uPointer"), i.pointer[0], i.pointer[1]);
    gl.uniform3f(u("uTap"), i.tap[0], i.tap[1], calm ? 1e4 : this.clock - i.tapAt);
    for (const s of [...STATES, ...sh.info.states.map(c => c.name)]) gl.uniform1f(u("u" + cap(s)), i.now[s] ?? 0);
    for (const [n, v] of Object.entries(i.colors)) gl.uniform3f(u(n), v[0], v[1], v[2]);
    for (const p of sh.info.params) {
      const raw = parseFloat(attr(i.el, "-" + p.name) ?? "");
      gl.uniform1f(u(p.name), Math.min(p.max, Math.max(p.min, Number.isNaN(raw) ? p.default : raw)));
    }
    gl.disable(gl.BLEND);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    i.ctx.drawImage(c, 0, c.height - h, w, h, 0, 0, w, h);
    this.stats.frames++;
  }

  /** Let the browser paint any CSS color, then read it back. */
  private rgb(css: string): number[] {
    const hit = this.colorCache.get(css);
    if (hit) return hit;
    if (!this.paint) {
      const c = document.createElement("canvas"); c.width = c.height = 1;
      this.paint = c.getContext("2d", { willReadFrequently: true })!;
    }
    const p = this.paint;
    p.clearRect(0, 0, 1, 1); p.fillStyle = "#000"; p.fillStyle = css; p.fillRect(0, 0, 1, 1);
    const d = p.getImageData(0, 0, 1, 1).data;
    const v = [d[0] / 255, d[1] / 255, d[2] / 255];
    this.colorCache.set(css, v); this.alpha.set(css, d[3]);
    return v;
  }
}

export const shaine = new Shaine();
