"""Core behaviour that does not depend on a UI library."""
import functools, http.server, threading, sys
from playwright.sync_api import sync_playwright

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory="../dist"))
threading.Thread(target=srv.serve_forever, daemon=True).start()

JS = r"""async () => {
  const { shaine } = await import("/shaine.js"), out = {}, wait = t => new Promise(r => setTimeout(r, t));
  const S = (n, head, body) => shaine.register(`// @name ${n}\n${head}\nvec4 surface(vec2 uv){ return vec4(${body}, 1.); }`);
  document.body.innerHTML = '<button id=b shaine=a shaine-contrast=off style="width:120px;height:48px;color:#000;background:#fff">x</button>';
  const b = document.getElementById("b"), px = () => { const c = b.querySelector("canvas"); return [...c.getContext("2d").getImageData(9, 9, 1, 1).data]; };
  const r = S("a", '// @param one 0 0 1\n// @param two 1 0 1\n// @state done [data-done="true"]', "one, two, uDone");
  out.paramsWithoutText = r.ok && r.info.params.map(p => p.name).join() === "one,two";
  shaine.start(); await wait(300);
  out.start = px().join() === "0,255,0,255";
  b.dataset.done = "true"; await wait(90); const mid = px()[2]; await wait(900);
  out.stateEases = mid > 0 && mid < 255; out.stateOn = px()[2] === 255;
  const f = shaine.stats.frames; await wait(400); out.stateRests = shaine.stats.frames === f;
  b.setAttribute("shaine-one", "1"); await wait(200); out.lateParam = px()[0] === 255;
  b.dataset.done = "false"; await wait(1000); out.stateOff = px()[2] === 0;
  b.dataset.done = "true"; S("a", '// @state gone .gone', "0., 0., uGone"); b.className = "gone"; await wait(1000);
  out.liveEdit = px().join() === "0,0,255,255";
  const e1 = S("x", "// @state bad [[", "0.,0.,0."), e2 = S("y", "// @state error .z", "0.,0.,0.");
  out.badSelector = !e1.ok && e1.errors[0].line === 2; out.reserved = !e2.ok;
  // Press: a quick tap bends a plain gradient, then everything returns and rests
  shaine.register("// @name g\nvec4 surface(vec2 uv){ return vec4(uv.x, uv.x, uv.x, 1.); }");
  b.setAttribute("shaine", "g"); await wait(300);
  const at = x => b.querySelector("canvas").getContext("2d").getImageData(x, 24, 1, 1).data[0], tap = async () => {
    const q = b.getBoundingClientRect(), o = { clientX: q.left + 60, clientY: q.top + 24, pointerType: "touch" }, was = at(75); let most = 0;
    b.dispatchEvent(new PointerEvent("pointerdown", o)); b.dispatchEvent(new PointerEvent("pointerup", o));
    for (let k = 0; k < 12; k++) { await wait(25); most = Math.max(most, Math.abs(at(75) - was)); }
    await wait(2600); const n = shaine.stats.frames; await wait(300);
    return { most, back: Math.abs(at(75) - was) < 2 && shaine.stats.frames === n };
  };
  const soft = await tap(); out.pressBends = soft.most > 8; out.pressReturns = soft.back;
  b.setAttribute("shaine-press", "none"); await wait(200); out.pressOff = (await tap()).most < 2; b.removeAttribute("shaine-press");
  // Every press effect compiles, shows, and is gone again
  const effects = ["bloom","shatter","swirl","chroma","moire","kaleido","slice","burst","topo","bauhaus","melt","lens","dent","ripple","click"], dull = [];
  const snap = () => b.querySelector("canvas").getContext("2d").getImageData(0, 0, 120, 40).data, diff = (x, y) => x.reduce((n, v, k) => n + (Math.abs(v - y[k]) > 6), 0);
  for (const fx of effects) {
    b.setAttribute("shaine-press", fx); await wait(200); const was = snap(), q = b.getBoundingClientRect(), o = { clientX: q.left + 50, clientY: q.top + 20, pointerType: "touch" };
    b.dispatchEvent(new PointerEvent("pointerdown", o)); b.dispatchEvent(new PointerEvent("pointerup", o)); let most = 0;
    for (let k = 0; k < 10; k++) { await wait(60); most = Math.max(most, diff(was, snap())); }
    await wait(2000); const left = diff(was, snap()); if (most < 400 || left > 0) dull.push(fx + ":" + most + ":" + left);
  }
  b.removeAttribute("shaine-press"); out.effects = dull.length === 0 || dull.join();
  // Shaders compile on first use, and every bundled one is valid
  const link = WebGL2RenderingContext.prototype.linkProgram; let made = 0;
  WebGL2RenderingContext.prototype.linkProgram = function (...a) { made++; return link.apply(this, a); };
  const lib = await import("/shaders.js"), rs = lib.default.map(s => shaine.register(s));
  out.lazy = made === 0; b.setAttribute("shaine", "silk"); await wait(500); out.onlyUsed = made === 1;
  const broken = shaine.register("// @name late\nvec4 surface(vec2 uv) {\n  return oops;\n}");
  out.lateError = !broken.ok && broken.errors[0].line === 3;
  out.bundled = rs.filter(r => !r.ok || !r.info.description).map(r => r.info.name).join() === "" && rs.length === new Set(rs.map(r => r.info.name)).size;
  out.byName = lib.default.every(s => lib[s.match(/@name (\S+)/)[1]] === s);
  return out;
}"""
with sync_playwright() as p:
    page = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]).new_page()
    page.goto(f"http://127.0.0.1:{srv.server_port}/")
    res = page.evaluate(JS)
print("core", res)
sys.exit(not all(res.values()))
