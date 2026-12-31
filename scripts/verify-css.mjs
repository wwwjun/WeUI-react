#!/usr/bin/env node
/**
 * 组件样式一致性校验（薄壳）：检查项与实现单一来源在
 * @weui-skill/scripts shared/verify-css-core.mjs，本文件只注入本库的主题生成器。
 * 用法：node scripts/verify-css.mjs
 */
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { PKG_ROOT, buildThemeCss, STYLE_NAMES } from "./build-themes.mjs";
import { collectStyleIssues, reportVerifyCss } from "../../WeUI-skill/scripts/shared/verify-css-core.mjs";

const isMain = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (isMain)
  process.exit(
    reportVerifyCss(collectStyleIssues({ pkgRoot: PKG_ROOT, buildThemeCss, styleNames: STYLE_NAMES })) ? 1 : 0,
  );
