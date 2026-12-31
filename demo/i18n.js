// English is the source. Japanese is looked up by the English text.
const ja = {
 "Pixels assembling": "組み上がるドット",
 "Embers breathing under ash": "灰の下で息づく熾火",
 "Silk folds moving in a light wind": "風になびく絹のひだ",
 "Honey dripping from the top edge": "上から垂れる蜂蜜",
 "A neon tube along the border": "縁を走るネオン管",
 "Frosted glass facets": "面のあるすりガラス",
 "Cooling lava with glowing cracks": "割れ目が光る冷えかけの溶岩",
 "Holographic foil that shifts with the pointer": "ポインタで色が変わるホログラムの箔",
 "Brushed metal with a moving highlight": "光が動くヘアラインの金属",
 "Frost creeping in from the edges": "窓に広がる霜",
 "Shaine: shaders for any UI component": "Shaine：どのUI部品にも貼れるシェーダー",
 "These are real Angular Material, Ant Design and MUI components (16 more libraries are tested). They share one GLSL file, applied with a single attribute. Hover, press, or sign up as is to see the email error.": "下の3列は、本物のAngular Material、Ant Design、MUIです（ほか16種類でも動作確認済み）。同じGLSLを1枚、属性ひとつで貼っています。なぞる、押す、そのまま申し込む（メールの形式エラー）を試してください。",
 "Make one from words": "言葉から作る",
 "An AI reads the Shaine guide and writes the GLSL. If it does not compile, it sees the line numbers and fixes it. The result goes straight onto the three libraries above.": "AIがShaineの仕様書を読んでGLSLを書き、コンパイルエラーが出たら行番号を見て自分で直します。できたものは、上の3ライブラリにそのまま貼られます。",
 "What should it feel like?": "どんな質感にする？",
 "Ink soaking into rough paper. It gathers near the pointer, and the paper turns coarse on error": "和紙に墨がにじむ感じ。ホバーで墨が寄ってきて、エラーでは紙がざらつく",
 "Ask the AI": "AIに作ってもらう",
 "Copy the AI guide": "AI向け仕様書をコピー",
 "Stop": "止める",
 "GLSL (edits apply as you type)": "GLSL（書き換えるとすぐ反映されます）",
 "60 components, one WebGL context": "60個並べても、WebGLは1枚",
 "Every component shares one drawing surface. Drawing stops when nothing moves, so the count returns to 0 unless the shader is always on.": "1枚の描画面を全部品で使い回します。静止中は描画を止めるので、常時動くシェーダー以外は0に戻ります。",
 "Add 60 buttons": "60個並べる",
 "Set all to loading": "全部を読み込み中にする",
 "component draws per second": "部品の描画回数／秒",
 "JS per frame (ms)": "1フレームのJS処理（ms）",
 "WebGL context": "WebGLコンテキスト",
 "UI libraries tested": "種類のUIライブラリで動作を確認",
 "Automated tests on each library's real button, input and card check that the shader shows, that loading and error states arrive, and that it survives a text update (Chromium, December 2026).": "各ライブラリの本物の部品で、ボタン、入力欄、カードが塗られること、読み込み中とエラーが届くこと、文字の更新後も残ることを自動テストで確かめました（Chromium、2026年12月）。",
 "Any framework": "共通",
 "Two calls to set up, one attribute to apply": "組み込みは2行、貼るのは属性ひとつ",
 "Silky bands of light drifting slowly. For hero buttons and cards": "絹のような光の帯がゆっくり流れる。主役のボタンやカード向け",
 "Ink bleeds out from where you press. For submit and confirm buttons": "押した場所からインクがにじんで広がる。確定や送信のボタン向け",
 "Print halftone. Dots swell near the pointer. For lively surfaces": "印刷の網点。ポインタの近くで点が大きくなる。にぎやかな面に",
 "Map contour lines. Quiet, stays out of the way. For inputs and lists": "地図の等高線。静かで情報の邪魔をしない。入力欄や一覧向け",
 "A net of light on water. Pressing makes ripples": "水面の光の網。押すと波紋が立つ",
 "Woven cloth. Dents under the pointer, frays on error. For calm texture": "布の織り目。押すとへこみ、エラーで糸がほつれる。落ち着いた質感に",
 "Weekend show": "週末の展示会",
 "12 seats left": "残り12席",
 "Email": "メール",
 "Check the format": "形式を確認してください",
 "Sending": "送信中",
 "Sign up": "申し込む",
 "Applied": "反映しました",
 "Line": "行",
 "Guide copied. Paste it into the AI you use": "仕様書をコピーしました。使っているAIに渡してください",
 "Could not copy. Use AI_GUIDE.md from the repository": "コピーできませんでした。配布ファイルのAI_GUIDE.mdを使ってください",
 "Describe the texture you want": "作りたい質感を書いてください",
 "Calling the AI…": "AIを呼び出しています…",
 "No AI is available on this page. Copy the guide and give it to your own AI": "この画面ではAIを呼べません。仕様書をコピーして、手元のAIに渡してください",
 "Writing GLSL…": "GLSLを書いています…",
 "Fixing the errors…": "エラーを見て直しています…",
 "Done:": "できました:",
 "fixed its own errors": "エラーを自分で直しました",
 "It did not compile after 3 tries. Try other words": "3回試しましたが、コンパイルが通りませんでした。言葉を変えてみてください",
 "Stopped": "止めました",
 "Usage limit reached. Try again in a while": "利用上限に達しました。少し待ってから試してください",
 "Could not reach the AI. Try again": "AIを呼び出せませんでした。もう一度試してください",
 "The UI libraries did not load. Reopen the page": "UIライブラリを読み込めませんでした。ページを開き直してください",
 "Part": "部品",
 "Third-party licenses": "使用ライブラリのライセンス"
};
let lang = "en";
try { lang = localStorage.getItem("shaine-lang") ?? (navigator.language.startsWith("ja") ? "ja" : "en"); } catch { /* storage may be blocked */ }
const source = new Map(); // text node -> English
export const t = s => (lang === "ja" ? ja[s] ?? s : s);
export const getLang = () => lang;
export function setLang(next = lang) {
  lang = next;
  try { localStorage.setItem("shaine-lang", lang); } catch { /* same */ }
  document.documentElement.lang = lang;
  if (!source.size) {
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) { const n = walk.currentNode, s = n.data.trim(); if (ja[s] && n.parentElement.id !== "wish") source.set(n, s); }
  }
  for (const [n, s] of source) n.data = n.data.replace(n.data.trim(), t(s));
  const wish = document.getElementById("wish"), first = wish.defaultValue.trim();
  if ([first, ja[first]].includes(wish.value.trim())) wish.value = t(first);
  document.getElementById("lang").textContent = lang === "ja" ? "English" : "日本語";
}
window.demoText = t;
