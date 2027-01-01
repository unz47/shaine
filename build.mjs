import { copyFileSync, mkdirSync } from "node:fs"; import { build } from "esbuild"; import { readdirSync, readFileSync, writeFileSync } from "node:fs";
mkdirSync("dist", { recursive: true });
const src = readdirSync("shaders").filter(f => f.endsWith(".glsl")).map(f => readFileSync("shaders/" + f, "utf8"));
const names = src.map(s => s.match(/@name (\S+)/)[1]);
writeFileSync("dist/shaders.js", "// shaders/*.glsl  (generated)\n" + src.map((s, i) => `export const ${names[i]} = \`` + s.replace(/[`\\$]/g, "\\$&") + "`;\n").join("") + `export default [${names.join(", ")}];\n`);
writeFileSync("dist/guide.js", "// AI_GUIDE.md  (generated)\nexport default " + JSON.stringify(readFileSync("AI_GUIDE.md", "utf8")) + ";\n");
await build({ entryPoints: ["src/shaine.ts"], outfile: "dist/shaine.js", bundle: true, format: "esm", target: "es2022" });
if (process.argv.includes("--demo")) {
  const { metafile } = await build({ entryPoints: ["demo/libs.tsx"], outfile: "demo/libs.js", bundle: true, minify: true, format: "esm", target: "es2022", define: { "process.env.NODE_ENV": '"production"', ngDevMode: "false" }, legalComments: "none", metafile: true });
  // Full license text of every package that ends up in the demo bundle
  const dirs = new Set(["node_modules/@angular/material"]);
  for (const f of Object.keys(metafile.inputs)) {
    const m = f.match(/^(.*node_modules\/(?:@[^/]+\/)?[^/]+)\//);
    if (m) dirs.add(m[1]);
  }
  const text = [...dirs].sort().map(d => {
    const p = JSON.parse(readFileSync(d + "/package.json", "utf8"));
    const file = readdirSync(d).find(f => /^(licen[cs]e|copying)/i.test(f));
    return `== ${p.name} ${p.version} (${p.license})\n\n${file ? readFileSync(d + "/" + file, "utf8").trim() : "No license file in the package. Source: " + (p.repository?.url ?? p.repository ?? p.homepage ?? "npm")}\n`;
  });
  mkdirSync("site/play", { recursive: true });
  writeFileSync("site/play/licenses.txt", text.join("\n"));
}
writeFileSync("dist/shaders.d.ts", names.map(n => `export declare const ${n}: string;\n`).join("") + "declare const shaders: string[];\nexport default shaders;\n");
if (process.argv.includes("--demo")) {
  // web/ is the landing page, demo/ is served at play/
  for (const f of ["web/index.html", "web/app.js", "web/i18n.js", "docs/og.png", "dist/shaine.js", "dist/shaders.js"]) copyFileSync(f, "site/" + f.split("/")[1]);
  for (const f of ["demo/index.html", "demo/app.js", "demo/i18n.js", "demo/libs.js", "demo/material.css", "dist/shaine.js", "dist/shaders.js", "dist/guide.js"]) copyFileSync(f, "site/play/" + f.split("/")[1]);
}
