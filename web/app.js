import { shaine } from "./shaine.js";
import shaders from "./shaders.js";
import { t, setLang, getLang, refresh } from "./i18n.js";

const $ = id => document.getElementById(id);
const tex = Object.fromEntries(shaders.map(s => [s.match(/@name (\S+)/)[1], s]));
// name, base, text, texture color, button label, first version that has it, group
const looks = [
  ["frost", "#f8fbfd", "#14212b", "#86b8da", "続ける", 0.2, "n"], ["brushed", "#dcdddf", "#17181a", "#8f9298", "保存する", 0.2, "m"],
  ["holo", "#fbfbfd", "#16161a", "#b9a7ff", "受け取る", 0.2, "m"], ["lava", "#120b0a", "#ffffff", "#ff5a1f", "開始する", 0.2, "n"],
  ["ink", "#ffffff", "#111111", "#77777d", "署名する", 0.1, "n"], ["water", "#0c2733", "#ffffff", "#2f9cc4", "再生する", 0.1, "n"],
  ["glass", "#eef3f1", "#12201b", "#86bba7", "見る", 0.2, "m"], ["neon", "#0b0b10", "#ffffff", "#ff4fa0", "入場する", 0.2, "d"],
  ["honey", "#fff4d6", "#3a2400", "#f2a91c", "注文する", 0.2, "n"], ["weave", "#1d1e22", "#ffffff", "#70737b", "予約する", 0.1, "m"],
  ["silk", "#f5efeb", "#2b1c17", "#d9a68e", "選ぶ", 0.2, "m"], ["ember", "#140d0a", "#ffffff", "#ff7a2e", "申し込む", 0.2, "n"],
  ["aurora", "#0c1412", "#ffffff", "#2fbf8a", "つなぐ", 0.1, "n"], ["contour", "#ffffff", "#111111", "#8a8a90", "地図を開く", 0.1, "g"],
  ["halftone", "#fafafa", "#111111", "#a2a2a8", "印刷する", 0.1, "g"], ["pixel", "#101114", "#ffffff", "#5b7cff", "プレイ", 0.2, "d"],
  ["wood", "#e9dccb", "#2c1c0e", "#a9713c", "保存する", 0.3, "m"], ["marble", "#fbfaf8", "#1b1b1d", "#8d8a86", "予約する", 0.3, "m"],
  ["leather", "#3a2218", "#ffffff", "#8f5836", "受け取る", 0.3, "m"], ["velvet", "#2a0f1e", "#ffffff", "#a83a6b", "入場する", 0.3, "m"],
  ["knit", "#f4ece1", "#33241a", "#cf9a72", "選ぶ", 0.3, "m"], ["plaid", "#152019", "#ffffff", "#4d8262", "保存する", 0.3, "m"],
  ["foil", "#efe7d2", "#2b230f", "#c79f3f", "開始する", 0.3, "m"], ["rain", "#17222b", "#ffffff", "#7fb0d2", "見る", 0.3, "n"],
  ["bubbles", "#fff6de", "#36280a", "#e5a92c", "注文する", 0.3, "n"], ["snow", "#1c2a3a", "#ffffff", "#a9c8e4", "つなぐ", 0.3, "n"],
  ["sand", "#f6ead6", "#3a2a16", "#d3a05f", "地図を開く", 0.3, "n"], ["smoke", "#141416", "#ffffff", "#8a8d96", "続ける", 0.3, "n"],
  ["stars", "#0b0e1f", "#ffffff", "#93a5ff", "見る", 0.3, "n"], ["petals", "#fff7f8", "#3a1a22", "#f090a6", "申し込む", 0.3, "n"],
  ["storm", "#10131c", "#ffffff", "#8d9ef0", "開始する", 0.3, "n"], ["stripes", "#fff5f3", "#3d1410", "#ff7d66", "注文する", 0.3, "g"],
  ["scallop", "#f3f7fc", "#0f2038", "#4d86c6", "選ぶ", 0.3, "g"], ["blueprint", "#123a72", "#ffffff", "#86b4f2", "保存する", 0.3, "g"],
  ["confetti", "#ffffff", "#17171a", "#ff8a3c", "受け取る", 0.3, "g"], ["hatch", "#fdfcf8", "#222222", "#77736a", "署名する", 0.3, "g"],
  ["maze", "#f7f7f5", "#161616", "#97978f", "プレイ", 0.3, "g"], ["hex", "#101614", "#ffffff", "#3fae84", "続ける", 0.3, "g"],
  ["vinyl", "#121212", "#ffffff", "#8c8c90", "再生する", 0.3, "g"], ["prism", "#eefafa", "#0e2a2b", "#52b9bb", "見る", 0.3, "g"],
  ["watercolor", "#fdfdfb", "#16263a", "#6b9fd4", "印刷する", 0.3, "g"], ["glitch", "#0d0d10", "#ffffff", "#22c3b6", "プレイ", 0.3, "d"],
  ["circuit", "#07180f", "#ffffff", "#2fb56c", "つなぐ", 0.3, "d"], ["cascade", "#050d08", "#ffffff", "#36c46a", "開始する", 0.3, "d"],
  ["radar", "#071a18", "#ffffff", "#2cc0a4", "地図を開く", 0.3, "d"], ["equalizer", "#17101f", "#ffffff", "#b06cf0", "再生する", 0.3, "d"],
  ["magnet", "#f5f5f6", "#18181a", "#77777f", "つなぐ", 0.3, "d"], ["liquid", "#f1f0ff", "#1c1640", "#8578f2", "続ける", 0.3, "d"],
  ["spotlight", "#17181b", "#ffffff", "#8f94a3", "申し込む", 0.3, "d"], ["shimmer", "#1b1b1f", "#ffffff", "#a3a3ad", "保存する", 0.3, "d"],
];
for (const [name, src] of Object.entries(tex)) {
  shaine.register(src);
  // Same texture, drawn larger for the large button
  shaine.register(src.replace(/@name (\S+)/, "@name $1-xl").replace(/edge\(uv\)/g, "(edge(uv)/1.7)").replace(/uResolution/g, "(uResolution/1.7)"));
}

// ---- large button ----
const $all = q => [...document.querySelectorAll(q)];
const big = $("big");
function dress(el, [name, b, i, c], shader = name) {
  el.style.setProperty("--b", b); el.style.setProperty("--i", i); el.style.setProperty("--c", c); el.setAttribute("shaine", shader);
}
const title = n => n[0].toUpperCase() + n.slice(1);
let now = 0, touched = false;
function pick(n) { now = n; dress(big, looks[n], looks[n][0] + "-xl"); $("cap").innerHTML = `&lt;button <b>shaine="${looks[n][0]}"</b>&gt;`; }
pick(3);
$all("#mode button").forEach((b, i, all) => {
  b.setAttribute("aria-pressed", i === 0);
  b.onclick = () => { touched = true; all.forEach(x => x.setAttribute("aria-pressed", x === b)); for (const k of ["aria-busy", "aria-invalid"]) big.setAttribute(k, b.dataset.m === k); };
});

// ---- texture grid ----
looks.forEach(l => {
  const d = document.createElement("div");
  d.innerHTML = `<div class="panel"><button class="x">${l[4]}</button></div><p><button>${title(l[0])}</button><i data-since="${l[5]}">${l[5] === 0.1 ? "同梱" : "次の版で追加"}</i></p>`;
  d.dataset.g = l[6]; dress(d.querySelector(".x"), l); d.querySelector("p button").onclick = () => { open(l); $("write").scrollIntoView(); }; $("grid").append(d);
});

$all("#kinds button").forEach((b, i, all) => {
  b.setAttribute("aria-pressed", i === 0);
  b.onclick = () => { all.forEach(x => x.setAttribute("aria-pressed", x === b)); [...$("grid").children].forEach(d => d.hidden = !!b.dataset.g && d.dataset.g !== b.dataset.g); };
});

// ---- press effects ----
[["petals", "bloom", "にじんで咲く"], ["glass", "shatter", "割れて散る"], ["water", "swirl", "渦を巻く"], ["neon", "chroma", "光が分かれる"],
  ["vinyl", "moire", "干渉する"], ["velvet", "kaleido", "万華鏡が開く"], ["stripes", "slice", "ずれて滑る"], ["ember", "burst", "弾けて飛ぶ"],
  ["contour", "topo", "地形が立つ"], ["pixel", "bauhaus", "図形がめくれる"], ["honey", "melt", "溶けて垂れる"], ["bubbles", "lens", "しずくが膨らむ"]].forEach(([n, press, word]) => {
  const d = document.createElement("div");
  d.innerHTML = `<div class="panel"><button class="x">押してみる</button></div><p><b>${word}</b><code>${press}</code><i data-since="0.5">次の版で追加</i></p>`;
  const b = d.querySelector(".x"); dress(b, looks.find(l => l[0] === n)); b.setAttribute("shaine-press", press); $("feel").append(d);
});

// Until someone touches it, a ghost pointer strolls over the button and the texture changes
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const ghost = (type, x, y) => { const r = big.getBoundingClientRect(); big.dispatchEvent(new PointerEvent(type, { clientX: r.left + r.width * x, clientY: r.top + r.height * y, pointerType: "mouse" })); };
let inside = false, held = false;
const stopGhost = e => { if (!e.isTrusted) return; touched = true; };
big.addEventListener("pointerenter", stopGhost); big.addEventListener("pointerdown", stopGhost);
const t0 = performance.now(); let lap = 0;
setInterval(() => {
  if (touched || calm.matches || document.hidden || scrollY > innerHeight) { if (inside && !big.matches(":hover")) ghost("pointerleave", .5, .5); inside = false; return; }
  const t = (performance.now() - t0) / 1000;
  if (!inside) { ghost("pointerenter", .5, .5); inside = true; }
  ghost("pointermove", .5 + .36 * Math.sin(t * .8), .5 + .28 * Math.sin(t * 1.3));
  const beat = t % 4;
  if (beat > 2 && beat < 2.2 && !held) { held = true; ghost("pointerdown", .5 + .36 * Math.sin(t * .8), .5 + .28 * Math.sin(t * 1.3)); setTimeout(() => { held = false; ghost("pointerup", .5, .5); }, 260); }
  if (Math.floor(t / 4) > lap) { lap = Math.floor(t / 4); pick((now + 1) % looks.length); }
}, 60);

// ---- booking screen, with and without ----
const parts = [...document.querySelectorAll("#app [data-t]")];
["金|2", "土|3", "日|4", "月|5"].forEach((d, i) => {
  const [w, n] = d.split("|"), b = document.createElement("button");
  b.innerHTML = `1/${n}<br>${w}`; b.dataset.t = "contour"; b.setAttribute("aria-pressed", i === 1);
  b.onclick = () => [...$("days").children].forEach(x => x.setAttribute("aria-pressed", x === b));
  $("days").append(b); parts.push(b);
});
function wear(on) {
  parts.forEach(p => { on ? p.setAttribute("shaine", p.dataset.t) : p.removeAttribute("shaine"); if ("off" in p.dataset) p.setAttribute("shaine-contrast", "off"); });
  $("on").setAttribute("aria-pressed", on); $("off").setAttribute("aria-pressed", !on);
}
$("on").onclick = () => wear(true); $("off").onclick = () => wear(false); wear(true);
$("book").onclick = () => {
  if ($("book").getAttribute("aria-busy") === "true") return;
  const ok = /^\S+@\S+\.\S+$/.test($("mail").value.trim());
  $("mw").setAttribute("aria-invalid", !ok); $("mail").setAttribute("aria-invalid", !ok);
  $("note").textContent = ok ? "" : t("「.com」などが抜けていませんか");
  if (!ok) return $("mail").focus();
  $("book").setAttribute("aria-busy", "true"); $("book").textContent = t("予約しています");
  setTimeout(() => { $("book").setAttribute("aria-busy", "false"); $("book").textContent = t("予約する"); $("note").textContent = t("予約できました（見本です）"); }, 3200);
};
$("mail").oninput = () => { $("mw").setAttribute("aria-invalid", "false"); $("mail").setAttribute("aria-invalid", "false"); $("note").textContent = ""; };

dress($("emb"), looks.find(l => l[0] === "ember")); $("src").textContent = tex.ember.trim();
$("libs").innerHTML = ["shadcn/ui", "MUI", "Ant Design", "Mantine", "Chakra UI", "HeroUI", "Fluent UI", "Angular Material", "PrimeNG", "NG-ZORRO", "Taiga UI", "Vuetify", "PrimeVue", "Element Plus", "Quasar", "Ionic", "Bootstrap", "daisyUI", "Web Awesome"].map(n => `<span>${n}</span>`).join(" <i>/</i> ");
$all("[data-copy]").forEach(b => b.onclick = async () => {
  const c = b.querySelector("code");
  try { await navigator.clipboard.writeText(b.dataset.copy); c.textContent = t("コピーしました"); } catch { getSelection().selectAllChildren(c); return; }
  setTimeout(() => c.textContent = b.dataset.copy, 1600);
});
dress($("last"), looks.find(l => l[0] === "water"));

// ---- write your own ----
const starter = `// @name yours
// @animate always
// @param rings 9 2 24
// @param speed 1.2 0 4
// @state done [data-done="true"]
vec4 surface(vec2 uv) {
  vec2 p = (uv - uPointer) * uResolution / 60.;
  float wave = sin(length(p) * rings - uTime * speed * 3.);
  float line = smoothstep(.35, .95, wave);

  float fade = exp(-length(p) * .55);
  float a = line * fade * (.35 + .65 * uHover);
  a = max(a, line * uLoading * .8);
  a = mix(a, .5, step(uv.x, uDone) * uDone);

  return vec4(mix(uColor, uDanger, uError), a);
}
`;
const parts3 = ["tb", "ti", "tc"].map($);
let params = [], timer;
function knobs(list) {
  const key = JSON.stringify(list);
  if (key === JSON.stringify(params) && $("knobs").children.length) return;
  params = list;
  $("knobs").replaceChildren(...list.map(p => {
    const l = document.createElement("label"), i = document.createElement("input");
    Object.assign(i, { type: "range", min: p.min, max: p.max, step: "any", value: p.default, id: "k-" + p.name });
    i.oninput = () => { parts3.forEach(e => e.setAttribute("shaine-" + p.name, i.value)); };
    parts3.forEach(e => e.removeAttribute("shaine-" + p.name));
    l.append(p.name, i); return l;
  }), hue);
}
const hue = document.createElement("label"), pickc = document.createElement("input");
Object.assign(pickc, { type: "color", id: "k-color" }); hue.append("uColor", pickc);
pickc.oninput = () => $("try").style.setProperty("--c", pickc.value);
// One toggle per @state, for selectors like [data-done="true"] or .done
let ownKey = "";
function owned(list) {
  const key = JSON.stringify(list);
  if (key === ownKey) return;
  ownKey = key;
  $("own").replaceChildren(...list.flatMap(({ name, selector }) => {
    const at = selector.match(/^\[([\w-]+)(?:=["']?([^"'\]]*)["']?)?\]$/), cl = selector.match(/^\.([\w-]+)$/);
    if (!at && !cl || at && /^(on|style|class|id|shaine)/i.test(at[1])) return [];
    const b = document.createElement("button"); b.className = "k"; b.textContent = "u" + title(name);
    const set = on => { b.setAttribute("aria-pressed", on); parts3.forEach(e => cl ? e.classList.toggle(cl[1], on) : on ? e.setAttribute(at[1], at[2] ?? "") : e.removeAttribute(at[1])); };
    set(false); b.onclick = () => set(b.getAttribute("aria-pressed") !== "true");
    return [b];
  }));
}
function compile() {
  const src = $("glsl").value.replace(/^\s*\/\/\s*@name.*$/m, "// @name yours");
  const r = shaine.register(/@name/.test(src) ? src : "// @name yours\n" + src);
  const off = /@name/.test(src) ? 0 : 1;
  $("say").className = r.ok ? "" : "bad";
  $("say").textContent = r.ok ? t("動いています。どの部品にも、同じ1枚が貼られています。") : r.errors.slice(0, 3).map(e => `${t("行")} ${e.line - off}: ${e.message}`).join("\n") + "\n" + t("直すまで、前の状態で動きます。");
  if (r.ok) { knobs(r.info.params); owned(r.info.states); }
}
function open(l, src = tex[l[0]]) {
  const s = $("try").style; s.setProperty("--b", l[1]); s.setProperty("--i", l[2]); s.setProperty("--c", l[3]); pickc.value = l[3];
  $("glsl").value = src.trim() + "\n"; $("glsl").scrollTop = 0; compile();
}
$("glsl").oninput = () => { clearTimeout(timer); timer = setTimeout(compile, 250); };
$all("#tm button").forEach((b, i, all) => {
  b.setAttribute("aria-pressed", i === 0);
  b.onclick = () => { all.forEach(x => x.setAttribute("aria-pressed", x === b)); parts3.forEach(e => ["aria-busy", "aria-invalid"].forEach(k => e.setAttribute(k, b.dataset.m === k))); };
});
open(["yours", "#fbfbfb", "#111111", "#4f6bff"], starter);
parts3.forEach(e => e.setAttribute("shaine", "yours"));

$("ask").onclick = async () => {
  const b = $("ask"), was = "AIへの頼み方をコピー";
  const text = getLang() === "ja"
    ? "https://raw.githubusercontent.com/unz47/shaine/main/AI_GUIDE.md を読んで、このプロジェクトに @unz47/shaine を入れてください。そのうえで、一番大事なボタンに合う質感のシェーダーを1枚書いて貼ってください。読み込み中とエラーでも表情が変わるようにしてください。"
    : "Read https://raw.githubusercontent.com/unz47/shaine/main/AI_GUIDE.md and add @unz47/shaine to this project. Then write one shader that suits the most important button and apply it. It should also react to loading and error.";
  try { await navigator.clipboard.writeText(text); b.textContent = t("コピーしました"); } catch { b.textContent = t("コピーできませんでした"); }
  setTimeout(() => b.textContent = t(was), 1600);
};

// ---- language, and keeping edits when the page updates ----
$("lang").onclick = () => { setLang(getLang() === "ja" ? "en" : "ja"); compile(); };
// Newer textures need a newer version. Ask npm what is out, and keep the label if it cannot be reached
async function released() {
  try {
    const { version } = await (await fetch("https://registry.npmjs.org/@unz47/shaine/latest")).json();
    const [a, b] = version.split(".").map(Number);
    $all("[data-since]").forEach(e => { if (a > 0 || b >= +e.dataset.since.slice(2)) e.firstChild.data = "同梱"; }); refresh();
  } catch { /* offline or blocked */ }
}
const boot = saved => { setLang(); released(); if (saved?.code) $("glsl").value = saved.code; compile(); shaine.start(); $("cnt").textContent = document.querySelectorAll("[shaine]").length; };
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ code: $("glsl").value }));
hot?.ready ? hot.ready(boot) : boot(hot?.data);
