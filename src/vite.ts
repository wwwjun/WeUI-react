import type { Plugin } from "vite";

const PKG = "@weui-skill/react";

/** 只处理源码模块（排除依赖、虚拟模块与样式文件） */
function isSourceModule(id: string): boolean {
  if (id.includes("node_modules") || id.startsWith("\0")) return false;
  const clean = id.split("?")[0];
  return /\.[cm]?[jt]sx?$/.test(clean);
}

/** 取 from 关键字之前、当前 import/export 语句的起始片段（跨行 import 也能取到整句） */
function statementClause(code: string, fromIndex: number): string | null {
  const before = code.slice(0, fromIndex);
  const re = /\b(?:import|export)\b/g;
  let last = -1;
  let m: RegExpExecArray | null;
  while ((m = re.exec(before))) last = m.index;
  if (last < 0) return null;
  const clause = before.slice(last).trim();
  // 语句不应跨过更早的分号；否则说明这个 from 不属于一条 import/export 语句
  return clause.includes(";") ? null : clause;
}

/** 具名列表里是否有非 type 的运行时说明符（`{ type A, B as C }`） */
function hasValueSpecifier(list: string): boolean {
  return list.split(",").some((raw) => {
    const part = raw.trim();
    return part.length > 0 && !/^type\s/.test(part);
  });
}

/**
 * 从模块源码中收集对 @weui-skill/react 的运行时组件引用名：
 *  - 根入口具名 import / export：`import { Button, type ButtonProps as P, Table as T } from "@weui-skill/react"`
 *  - 逐组件子路径 import / export：`from "@weui-skill/react/Button"`
 * `import type` / `export type` 语句与内联 `type` 说明符不产生运行时组件，跳过。
 */
function collectComponentNames(code: string): Set<string> {
  const names = new Set<string>();
  const fromRe = /\bfrom\s+["']([^"']+)["']/g;
  for (const m of code.matchAll(fromRe)) {
    const spec = m[1];
    if (spec !== PKG && !spec.startsWith(`${PKG}/`)) continue;
    const clause = statementClause(code, m.index);
    if (!clause || /^(?:import|export)\s+type\b/.test(clause)) continue;
    const braces = /\{([\s\S]*)\}\s*$/.exec(clause);

    if (spec !== PKG) {
      // 子路径：@weui-skill/react/<Name>（多段路径如 /Button/style.css 不是组件入口）
      const name = spec.slice(PKG.length + 1);
      if (!/^[A-Za-z_$][\w$]*$/.test(name)) continue;
      // 具名列表全是 type 说明符时只是类型引用；默认 / 命名空间导入视为运行时引用
      if (braces && !hasValueSpecifier(braces[1])) continue;
      names.add(name);
      continue;
    }

    // 根入口只认具名列表：默认 / 命名空间导入不指向具体组件
    if (!braces) continue;
    for (const raw of braces[1].split(",")) {
      const part = raw.trim();
      if (!part || /^type\s/.test(part)) continue;
      const name = part.split(/\s+as\s+/)[0].trim();
      if (/^[A-Za-z_$][\w$]*$/.test(name)) names.add(name);
    }
  }
  return names;
}

const BASE64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

/** sourcemap mappings 的 base64 VLQ 编码 */
function vlq(value: number): string {
  let v = value < 0 ? ((-value << 1) | 1) : value << 1;
  let out = "";
  do {
    let digit = v & 31;
    v >>>= 5;
    if (v > 0) digit |= 32;
    out += BASE64[digit];
  } while (v > 0);
  return out;
}

/**
 * 在代码头部插入若干行 import，并生成逐列对应的 sourcemap（与上游 map 的合并仍由 Vite 负责）：
 * 注入行没有原始位置；原文每个字符 (行, 列) 映射到生成结果偏移 offset 行的同列。
 * 不能只标行首——合并时要按列对齐上游 map（Svelte 编译器、esbuild 的映射常不在列 0），
 * 只标行首会让这些映射整段丢失。
 */
function prependLines(code: string, inserted: string, id: string) {
  const offset = inserted.split("\n").length;
  const lines = code.split("\n");
  const chunks: string[] = new Array(offset).fill("");
  let prevLine = 0;
  let prevCol = 0;
  for (let li = 0; li < lines.length; li++) {
    const len = lines[li]?.length ?? 0;
    if (len === 0) {
      chunks.push("");
      continue;
    }
    // 行首段：生成列 0、源索引 +0、原行号跳到 li、原列号回到 0；
    // 其余每列：生成列与原列都 +1（"C"），源索引与原行号不变（"A"、"A"）→ ",CAAC"
    const first = vlq(0) + vlq(0) + vlq(li - prevLine) + vlq(-prevCol);
    chunks.push(first + ",CAAC".repeat(len - 1));
    prevLine = li;
    prevCol = len - 1;
  }
  return {
    code: `${inserted}\n${code}`,
    map: {
      version: 3 as const,
      sources: [id],
      sourcesContent: [code],
      names: [],
      mappings: chunks.join(";"),
    },
  };
}

/**
 * Vite 插件：按需引入时自动补上组件样式。
 *
 * 对 `import { Button, Table } from "@weui-skill/react"` 与逐组件子路径
 * `import { Button } from "@weui-skill/react/Button"` 都会注入对应的
 * `@weui-skill/react/<Name>/style.css`；`import type` 与纯类型说明符不注入；
 * 主题文件仍需在应用入口引入一次。样式是否存在交给 Vite 解析器判断，
 * 因此非组件导出（applyTheme 等）不会被误注入。
 */
export function weuiReactStyles(): Plugin {
  return {
    name: "weui-react-styles",
    enforce: "pre",
    async transform(code, id) {
      if (!isSourceModule(id)) return null;
      if (!code.includes(PKG)) return null;

      const specs = new Set<string>();
      for (const name of collectComponentNames(code)) {
        const spec = `${PKG}/${name}/style.css`;
        if (specs.has(spec)) continue;
        const resolved = await this.resolve(spec, id);
        if (resolved) specs.add(spec);
      }

      if (specs.size === 0) return null;
      const injected = [...specs].map((s) => `import ${JSON.stringify(s)};`).join("\n");
      return prependLines(code, injected, id);
    },
  };
}
