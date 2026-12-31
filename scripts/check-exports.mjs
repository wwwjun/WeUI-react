#!/usr/bin/env node
/**
 * 构建后自检：package.json 的入口字段（main / module / types）与 exports 映射
 * 必须都能在 dist/ 里找到实际文件。
 *
 * 测试、类型检查与规范校验都不会加载构建产物，入口指向不存在的文件只有使用方
 * 真正 import 时才会暴露，所以在构建的最后一步补上这道检查。
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const pkgDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(readFileSync(join(pkgDir, "package.json"), "utf8"));

/** 把 exports 的值展开成目标路径列表（条件对象可能嵌套，逐层展开） */
function targetsOf(value) {
  if (typeof value === "string") return [value];
  if (value && typeof value === "object") return Object.values(value).flatMap(targetsOf);
  return [];
}

/** 目标路径是否可用：普通目标要求文件存在；带 * 的目标要求其所在目录存在且非空 */
function resolves(target) {
  const star = target.indexOf("*");
  if (star === -1) return existsSync(join(pkgDir, target));
  const dir = join(pkgDir, target.slice(0, star));
  return existsSync(dir) && readdirSync(dir).length > 0;
}

const missing = [];

for (const field of ["main", "module", "types"]) {
  const target = pkg[field];
  if (typeof target === "string" && !resolves(target)) missing.push(`${field} → ${target}`);
}

for (const [key, value] of Object.entries(pkg.exports ?? {})) {
  for (const target of targetsOf(value)) {
    // 以 ./ 开头的才是包内路径；指向其他包的再导出不在此检查
    if (!target.startsWith("./")) continue;
    if (!resolves(target)) missing.push(`exports["${key}"] → ${target}`);
  }
}

// 按需入口自检：src/index.ts 的每个组件导出都要有 dist/<Name>/{index.js,index.d.ts,style.css}，
// 且入口文件引用的保留模块（dist/components/...）真实存在。
// package.json 的 "./*" 是通配，只靠上面的通用检查发现不了个别组件入口缺失。
const entrySource = readFileSync(join(pkgDir, "src/index.ts"), "utf8");
const componentNames = [...entrySource.matchAll(/^export \{([^}]+)\} from "\.\/components\/[^"]+";/gm)]
  .flatMap((m) => m[1].split(",").map((s) => s.trim()))
  .filter(Boolean);
for (const name of componentNames) {
  for (const file of ["index.js", "index.d.ts", "style.css"]) {
    const p = join(pkgDir, "dist", name, file);
    if (!existsSync(p) || statSync(p).size === 0) missing.push(`按需入口 dist/${name}/${file} 缺失或为空`);
  }
  for (const [file, ext] of [["index.js", ".js"], ["index.d.ts", ".d.ts"]]) {
    const p = join(pkgDir, "dist", name, file);
    if (!existsSync(p)) continue;
    const m = /from\s+"(\.[^"]+)"/.exec(readFileSync(p, "utf8"));
    if (!m) continue;
    const target = resolve(dirname(p), m[1]);
    if (!existsSync(target.endsWith(ext) ? target : target + ext)) {
      missing.push(`dist/${name}/${file} 引用的模块不存在：${m[1]}`);
    }
  }
}

if (missing.length) {
  console.error(`入口指向了不存在的文件（共 ${missing.length} 处）：`);
  for (const item of missing) console.error(`  - ${item}`);
  process.exit(1);
}

// 按需样式依赖闭包自检：复杂组件依赖简单组件时，dist/<Name>/style.css 必须包含依赖闭包内
// 每个组件目录的样式（以及按需 _floating.css 与 base.css）。防止源码新增跨目录依赖后
// build-entries.mjs 扫描遗漏，导致按需引入缺样式。
{
  const compDir = join(pkgDir, "src/components");
  const compDirs = readdirSync(compDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);
  const codeFilesOf = (dir) =>
    readdirSync(join(compDir, dir)).filter((f) => /\.(tsx|ts)$/.test(f) && !/\.test\.(tsx|ts)$/.test(f));
  const cssFilesOf = (dir) => readdirSync(join(compDir, dir)).filter((f) => f.endsWith(".css")).sort();
  const typeOnlyClause = (clause) => {
    const braces = /\{([\s\S]*)\}\s*$/.exec(clause);
    return braces ? braces[1].split(",").every((raw) => !raw.trim() || /^type\s/.test(raw.trim())) : false;
  };
  const depDirsOf = (dir) => {
    if (dir === "_floating") return [];
    const deps = new Set();
    const add = (spec) => {
      const seg = /^\.\.\/([A-Za-z0-9_]+)(?:\/|$)/.exec(spec)?.[1];
      if (seg && seg !== dir && (compDirs.includes(seg) || seg === "_floating")) deps.add(seg);
    };
    for (const f of codeFilesOf(dir)) {
      const code = readFileSync(join(compDir, dir, f), "utf8");
      for (const m of code.matchAll(/\b(?:import|export)\s+([^;"']*?)\s+from\s+["'](\.[^"']+)["']/g)) {
        const clause = m[1].trim();
        if (/^type\b/.test(clause) || typeOnlyClause(clause)) continue;
        add(m[2]);
      }
      for (const m of code.matchAll(/\bimport\s+["'](\.[^"']+)["']/g)) add(m[1]);
    }
    return [...deps];
  };
  const closureOf = (dir) => {
    const seen = new Set();
    const stack = [...depDirsOf(dir)];
    while (stack.length) {
      const cur = stack.pop();
      if (seen.has(cur) || cur === dir) continue;
      seen.add(cur);
      stack.push(...depDirsOf(cur));
    }
    return [...seen].sort();
  };

  // 唯一类名标记：在全部组件 css（含 _floating）里只属于一个目录的类名
  const owners = new Map();
  const allCss = [{ dir: "_floating", path: join(compDir, "_floating.css") }];
  for (const dir of compDirs) for (const f of cssFilesOf(dir)) allCss.push({ dir, path: join(compDir, dir, f) });
  for (const { dir, path } of allCss) {
    for (const m of readFileSync(path, "utf8").matchAll(/\.(ax-[a-z0-9_-]+)/g)) {
      if (!owners.has(m[1])) owners.set(m[1], new Set());
      owners.get(m[1]).add(dir);
    }
  }
  const markerOf = new Map();
  for (const { dir, path } of allCss) {
    const cands = [];
    for (const m of readFileSync(path, "utf8").matchAll(/\.(ax-[a-z0-9_-]+)/g)) {
      const o = owners.get(m[1]);
      if (o.size === 1 && o.has(dir)) cands.push(m[1]);
    }
    cands.sort((a, b) => a.length - b.length || a.localeCompare(b));
    markerOf.set(path, cands[0]);
  }
  const hasClass = (css, cls) => new RegExp("\\." + cls + "(?![a-z0-9_-])").test(css);

  const styleMissing = [];
  const entryRe = /^export \{([^}]+)\} from "\.\/components\/([^/"]+)\/[^"]+";/gm;
  for (const m of entrySource.matchAll(entryRe)) {
    const dir = m[2];
    if (!compDirs.includes(dir)) continue;
    for (const raw of m[1].split(",")) {
      const part = raw.trim();
      if (!part || /^type\s/.test(part)) continue;
      const name = part.split(/\s+as\s+/).pop().trim();
      const cssPath = join(pkgDir, "dist", name, "style.css");
      if (!existsSync(cssPath)) continue;
      const cssText = readFileSync(cssPath, "utf8");
      const cl = closureOf(dir);
      const needCss = [];
      if (cl.includes("_floating")) needCss.push(join(compDir, "_floating.css"));
      for (const dep of cl) {
        if (dep === "_floating") continue;
        for (const f of cssFilesOf(dep)) needCss.push(join(compDir, dep, f));
      }
      // 自身 css：单 css 目录取全部；DatePicker 目录两份 css 按导出组件对应
      const own = cssFilesOf(dir);
      if (own.length === 1) needCss.push(join(compDir, dir, own[0]));
      else {
        const special = { DatePicker: "datepicker.css", DateRangePicker: "date-range.css" }[name];
        if (special) needCss.push(join(compDir, dir, special));
      }
      const lack = needCss
        .filter((p) => markerOf.get(p) && !hasClass(cssText, markerOf.get(p)))
        .map((p) => p.slice(compDir.length + 1));
      if (!cssText.includes(".ax-visually-hidden")) lack.push("styles/base.css");
      if (lack.length) styleMissing.push(`dist/${name}/style.css 缺少依赖样式：${lack.join(", ")}`);
    }
  }
  if (styleMissing.length) {
    console.error(`按需样式依赖闭包不完整（共 ${styleMissing.length} 处）：`);
    for (const item of styleMissing) console.error(`  - ${item}`);
    process.exit(1);
  }
}

console.log(
  `入口自检通过：main / module / types、exports 映射、${componentNames.length} 个按需组件入口（dist/<Name>/{index.js,index.d.ts,style.css}）均指向 dist/ 内的实际文件，按需样式依赖闭包完整`,
);
