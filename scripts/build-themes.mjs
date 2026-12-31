#!/usr/bin/env node
/**
 * 主题生成（薄壳）：实现单一来源在 @weui-skill/styles/scripts/build-themes.mjs，
 * 读取规范包的 tokens/ 与 recipes/，把生成结果写到本库 src/styles/themes/。
 * 本文件不含任何取值逻辑；库内 tokens/ 与 recipes/ 也是规范包的同步生成物（sync-styles.mjs）。
 *
 * 用法：node scripts/build-themes.mjs
 * 也可作为模块：import { buildThemeCss, STYLE_NAMES } from "./scripts/build-themes.mjs"
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { buildThemeCss, STYLE_NAMES } from "../../WeUI-styles/scripts/build-themes.mjs";

export { buildThemeCss, STYLE_NAMES };
/** 本库包根 */
export const PKG_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

function main() {
  const outDir = join(PKG_ROOT, "src", "styles", "themes");
  mkdirSync(outDir, { recursive: true });
  for (const name of STYLE_NAMES) {
    writeFileSync(join(outDir, `${name}.css`), buildThemeCss(name));
  }
  console.log(`已生成主题：${STYLE_NAMES.join(", ")} → src/styles/themes/（单一来源：@weui-skill/styles）`);
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (isMain) {
  main();
}
