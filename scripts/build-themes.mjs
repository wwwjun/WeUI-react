#!/usr/bin/env node
/**
 * 主题文件生成（当前只有 song-aesthetic）：tokens/<风格>/theme.css 的 :root 与 [data-theme="dark"] 两个 token 块
 *          + src/styles/recipes/<风格>.css 的组件变量（组件表里无法用 token 表达的取值）
 *          → src/styles/themes/<风格>.css（生成物，不手改，已 gitignore）
 *
 * tokens/<风格>/theme.css 固化自 WeUI-skill 规范包的 styles/<风格>/preview/theme.css
 * （其取值唯一来源是该风格 style.md 的 Token 表）。规范包升级 token 后需同步本文件。
 *
 * 用法：node scripts/build-themes.mjs
 * 也可作为模块：import { buildThemeCss, STYLE_NAMES } from "./scripts/build-themes.mjs"
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
export const PKG_ROOT = join(here, "..");
export const STYLE_NAMES = ["song-aesthetic"];

/** 取出选择器所在整行开头、与之完全对应的顶层块（含花括号） */
function extractBlock(css, selector) {
  const lines = css.split("\n");
  const start = lines.findIndex((l) => l.trim() === `${selector} {`);
  if (start === -1) throw new Error(`未找到顶层块：${selector}`);
  let depth = 0;
  const out = [];
  for (let i = start; i < lines.length; i++) {
    const line = lines[i];
    out.push(line);
    for (const ch of line) {
      if (ch === "{") depth++;
      else if (ch === "}") depth--;
    }
    if (depth === 0 && out.length) return out.join("\n");
  }
  throw new Error(`块 "${selector}" 未闭合`);
}

/** 生成某一风格的完整主题 CSS 文本 */
export function buildThemeCss(name) {
  const tokenCss = join(PKG_ROOT, "tokens", name, "theme.css");
  const recipeCss = join(PKG_ROOT, "src", "styles", "recipes", `${name}.css`);
  if (!existsSync(tokenCss)) throw new Error(`缺 ${tokenCss}`);
  if (!existsSync(recipeCss)) throw new Error(`缺 ${recipeCss}`);

  const css = readFileSync(tokenCss, "utf8");
  const tokens = [extractBlock(css, ":root"), extractBlock(css, '[data-theme="dark"]')];
  const recipe = readFileSync(recipeCss, "utf8");
  return [
    `/* 由 scripts/build-themes.mjs 生成，请勿手改。来源：tokens/${name}/theme.css（固化自 WeUI-skill 规范包）+ recipes/${name}.css */`,
    ...tokens,
    "",
    "/* 组件变量：取值来自该风格组件表的登记取值 */",
    recipe.trim(),
    "",
  ].join("\n");
}

function main() {
  const outDir = join(PKG_ROOT, "src", "styles", "themes");
  mkdirSync(outDir, { recursive: true });
  for (const name of STYLE_NAMES) {
    writeFileSync(join(outDir, `${name}.css`), buildThemeCss(name));
  }
  console.log(`已生成主题：${STYLE_NAMES.join(", ")} → src/styles/themes/`);
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (isMain) {
  main();
}
