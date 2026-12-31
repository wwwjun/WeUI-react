#!/usr/bin/env node
/**
 * 发布流程（薄壳）：file: 依赖的 pack 改写/还原逻辑单一来源在
 * WeUI-skill/scripts/shared/release-common.mjs。
 * 用法：node scripts/release.mjs [pack-rewrite|pack-restore|plan]
 */
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { runCli } from "../../WeUI-skill/scripts/shared/release-common.mjs";

const PKG_ROOT = resolve(import.meta.dirname, "..");
const isMain = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (isMain) runCli(process.argv, PKG_ROOT);

