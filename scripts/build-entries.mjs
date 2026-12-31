#!/usr/bin/env node
/**
 * 组件按需入口生成（React 适配层）：在 dist/ 下为每个导出组件生成独立子路径
 *   dist/<Name>/index.js    —— 只 re-export 该组件（指向保留模块的 dist/components/...）
 *   dist/<Name>/index.d.ts  —— 对应的类型入口
 *   dist/<Name>/style.css   —— 该组件样式闭包（base.css + 共享样式 + 依赖组件样式），按 style.css 登记顺序排列
 *
 * 公共原语（index.ts 解析 / 相对 import 扫描 / 模块解析 / style.css 顺序表）
 * 单一来源在 WeUI-skill/scripts/shared/entry-common.mjs；本文件只保留 React 的输出形态：
 * 构建期 dist 产物 + lightningcss minify + 单文件 CSS 聚合。
 * 依赖来源是 src/index.ts 的组件导出；CSS 闭包通过扫描源码的相对 import 递归得到。
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { transform } from "lightningcss";
import {
  pkgRootOf,
  parseIndexExports,
  resolveModule,
  scanRelativeSpecifiers,
  styleOrderFromStyleCss,
} from "../../WeUI-skill/scripts/shared/entry-common.mjs";

const pkgDir = pkgRootOf(import.meta.url);
const srcDir = join(pkgDir, "src");
const distDir = join(pkgDir, "dist");

/** 组件导出：{ name, moduleAbs }；type re-export 与非组件模块（theme 等）跳过 */
const components = [];
for (const e of parseIndexExports(readFileSync(join(srcDir, "index.ts"), "utf8"))) {
  if (e.typeOnly || !e.module.startsWith("components/")) continue;
  const abs = resolveModule(join(srcDir, "./" + e.module));
  for (const n of e.names) components.push({ name: n.exported, moduleAbs: abs });
}

/** style.css 的 @import 顺序即组件样式的规范顺序 */
const styleOrder = styleOrderFromStyleCss(join(srcDir, "styles/style.css"));

/** 模块 → 它负责的 CSS 文件（同目录唯一 CSS 归该目录组件；DatePicker 目录两份 CSS 显式指定；_floating 同名） */
function cssOwnedBy(file) {
  const rel = relative(srcDir, file).split("\\").join("/");
  if (rel === "components/_floating.tsx") return [join(srcDir, "components/_floating.css")];
  const m = /^components\/([^/]+)\/([^/]+)\.tsx?$/.exec(rel);
  if (!m) return [];
  const [, dir, base] = m;
  const dirAbs = join(srcDir, "components", dir);
  const cssFiles = readdirSync(dirAbs).filter((f) => f.endsWith(".css")).sort();
  if (cssFiles.length === 0) return [];
  if (cssFiles.length === 1) return [join(dirAbs, cssFiles[0])];
  const special = {
    "DatePicker/DatePicker": "datepicker.css",
    "DatePicker/DateRangePicker": "date-range.css",
  }[`${dir}/${base}`];
  if (!special) throw new Error(`目录 ${dir} 有多个 CSS 但未指定 ${base} 对应的样式文件`);
  return [join(dirAbs, special)];
}

/**
 * 从入口模块出发，收集相对 import 图上的全部 CSS。
 * `import type` 与纯 type 说明符跳过；直接 `import "./x.css"` 的样式文件也计入闭包。
 */
function collectCss(entryFile) {
  const visited = new Set();
  const css = new Set();
  const visit = (file) => {
    if (visited.has(file)) return;
    visited.add(file);
    if (file.endsWith(".css")) {
      css.add(file);
      return;
    }
    const code = readFileSync(file, "utf8");
    for (const { spec, sideEffect } of scanRelativeSpecifiers(code)) {
      visit(sideEffect ? join(dirname(file), spec) : resolveModule(join(dirname(file), spec)));
    }
    for (const c of cssOwnedBy(file)) css.add(c);
  };
  visit(entryFile);
  return [...css].sort((a, b) => (styleOrder.get(a) ?? 1e9) - (styleOrder.get(b) ?? 1e9));
}

const baseCss = join(srcDir, "styles/base.css");
const minifyCss = (css, filename) => {
  try {
    return transform({ filename, code: Buffer.from(css), minify: true }).code.toString();
  } catch (err) {
    throw new Error(`lightningcss 压缩失败（${filename}）：${err.message}`);
  }
};

const summary = [];
for (const { name, moduleAbs } of components) {
  const outDir = join(distDir, name);
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });

  const srcRel = relative(srcDir, moduleAbs).split("\\").join("/");
  const relModule = "../" + srcRel.replace(/\.tsx?$/, ".js");
  writeFileSync(join(outDir, "index.js"), `export { ${name} } from "${relModule}";\n`);
  const relType = "../" + srcRel.replace(/\.tsx?$/, "");
  writeFileSync(join(outDir, "index.d.ts"), `export * from "${relType}";\n`);

  const cssFiles = [baseCss, ...collectCss(moduleAbs)];
  const css = cssFiles.map((f) => readFileSync(f, "utf8")).join("\n");
  const min = minifyCss(css, `${name}/style.css`);
  writeFileSync(join(outDir, "style.css"), min);
  summary.push({ name, cssFiles: cssFiles.map((f) => relative(srcDir, f).split("\\").join("/")), cssBytes: Buffer.byteLength(min) });
}

console.log(`已生成 ${summary.length} 个组件按需入口 → dist/<Name>/{index.js,index.d.ts,style.css}`);
if (process.argv.includes("--verbose")) console.log(summary.map((s) => `${s.name} (${s.cssBytes}B) ← ${s.cssFiles.join(" + ")}`).join("\n"));
