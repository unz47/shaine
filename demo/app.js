import { shaine } from "./shaine.js";
import shaders from "./shaders.js";
import guide from "./guide.js";
import { t, getLang, setLang } from "./i18n.js";

const $ = id => document.getElementById(id);
const sources = new Map();   // name -> GLSL being edited
const own = new Set();       // made by the visitor or the AI
let now = "aurora";

for (const s of shaders) sources.set(shaine.register(s).info.name, s);
shaine.start();

function pick(name) {
  now = name;
  $("chips").replaceChildren(...[...sources.keys()].map(n => {
    const b = document.createElement("button");
    b.className = "b"; b.textContent = n; b.setAttribute("aria-pressed", n === name); b.onclick = () => pick(n);
    return b;
  }));
  $("about").textContent = t(shaine.catalog().find(s => s.name === name)?.description ?? "");
  $("code").value = sources.get(name);
  $("msg").textContent = "";
  window.setDemoShader?.(name);
  document.querySelectorAll("#many button").forEach(b => b.dataset.shaine = name);
}

function apply(source) {
  const r = shaine.register(source);
  $("msg").className = r.ok ? "" : "bad";
  $("msg").textContent = r.ok ? t("Applied") : r.errors.map(e => `${t("Line")} ${e.line}: ${e.message}`).join("\n");
  if (r.ok) {
    const fresh = !sources.has(r.info.name);
    if (fresh) own.add(r.info.name);
    sources.set(r.info.name, source);
    if (fresh || r.info.name !== now) { const at = $("code").selectionStart; pick(r.info.name); $("code").setSelectionRange(at, at); }
    else $("about").textContent = r.info.description;
  }
  return r;
}
let timer;
$("code").oninput = () => { clearTimeout(timer); timer = setTimeout(() => apply($("code").value), 350); };

$("copy").onclick = async () => {
  try { await navigator.clipboard.writeText(guide); say(t("Guide copied. Paste it into the AI you use")); }
  catch { say(t("Could not copy. Use AI_GUIDE.md from the repository"), true); }
};

// ---- Ask an AI. Errors go back with line numbers, up to two repairs ----
const say = (t, bad) => { $("ai").textContent = t; $("ai").className = bad ? "bad" : ""; };
let stopper;
$("stop").onclick = () => stopper?.abort();
$("make").onclick = async () => {
  const wish = $("wish").value.trim();
  if (!wish) return say(t("Describe the texture you want"), true);
  $("make").disabled = true; $("stop").hidden = false; stopper = new AbortController();
  say(t("Calling the AI…"));
  try {
    const sample = await window.claude?.use?.("sample");
    if (!sample) return say(t("No AI is available on this page. Copy the guide and give it to your own AI"), true);
    const taken = [...sources.keys()].join(", ");
    const talk = [{ role: "user", content: `${guide}\n\n---\nWrite one shader for the texture below. Reply with GLSL only. Pick a @name other than: ${taken}. Write @description in ${getLang() === "ja" ? "Japanese" : "English"}.\n\nTexture: ${wish}` }];
    for (let turn = 0; turn < 3; turn++) {
      say(t(turn ? "Fixing the errors…" : "Writing GLSL…"));
      const { text } = await sample(talk, { signal: stopper.signal, cache: false, onText: ({ text }) => { $("code").value = text; } });
      const code = (text.match(/```(?:glsl)?\s*\n([\s\S]*?)```/)?.[1] ?? text).trim() + "\n";
      const r = shaine.check(code);
      if (r.ok) { apply(code); return say(`${t("Done:")} ${r.info.name}${turn ? ` (${t("fixed its own errors")})` : ""}`); }
      $("code").value = code;
      talk.push({ role: "assistant", content: text }, { role: "user", content: "It did not compile. Reply with the whole corrected GLSL only.\n" + r.errors.map(e => `line ${e.line}: ${e.message}`).join("\n") });
    }
    say(t("It did not compile after 3 tries. Try other words"), true);
    $("code").value = sources.get(now);
  } catch (e) {
    $("code").value = sources.get(now);
    say(t(stopper.signal.aborted ? "Stopped" : e?.code === "rate_limited" ? "Usage limit reached. Try again in a while" : "Could not reach the AI. Try again"), !stopper.signal.aborted);
  } finally { $("make").disabled = false; $("stop").hidden = true; }
};

// ---- load ----
function grow() {
  if ($("many").children.length) return;
  for (let i = 1; i <= 60; i++) { const b = document.createElement("button"); b.textContent = `${t("Part")} ${i}`; b.dataset.shaine = now; $("many").append(b); }
  $("grow").disabled = true; setBusy();
}
function setBusy() { const on = $("busy").getAttribute("aria-pressed"); document.querySelectorAll("#many button").forEach(b => b.setAttribute("aria-busy", on)); }
$("grow").onclick = () => { grow(); $("many").scrollIntoView({ block: "nearest" }); };
$("busy").onclick = () => { grow(); $("busy").setAttribute("aria-pressed", $("busy").getAttribute("aria-pressed") !== "true"); setBusy(); $("many").scrollIntoView({ block: "nearest" }); };
let last = 0;
setInterval(() => {
  const d = shaine.stats.frames - last; last = shaine.stats.frames;
  $("n1").textContent = d.toLocaleString(); $("n2").textContent = d ? shaine.stats.ms.toFixed(1) : "0";
}, 1000);

// ---- start. Keeps shaders made here when the page updates ----
$("lang").onclick = () => { setLang(getLang() === "ja" ? "en" : "ja"); document.querySelectorAll("#many button").forEach((b, i) => b.lastChild.data = `${t("Part")} ${i + 1}`); pick(now); };
const boot = async saved => {
  setLang();
  for (const s of saved?.own ?? []) { const r = shaine.register(s); if (r.ok) { sources.set(r.info.name, s); own.add(r.info.name); } }
  if (saved?.wish) $("wish").value = saved.wish;
  pick(sources.has(saved?.now) ? saved.now : "aurora");
  try { await import("./libs.js"); pick(now); }
  catch (e) { console.error(e); $("about").textContent = t("The UI libraries did not load. Reopen the page"); }
};
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ own: [...own].map(n => sources.get(n)), wish: $("wish").value, now }));
hot?.ready ? hot.ready(boot) : boot(hot?.data);
