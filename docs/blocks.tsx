import { useState } from "react";
import type { ApiSection, DemoDef, PropRow } from "./types";

/** 源码块：等宽展示 */
export function CodeBlock({ code }: { code: string }) {
  return (
    <pre className="doc-code">
      <code>{code}</code>
    </pre>
  );
}

/** 演示容器：画布实时渲染 + 底栏切换源码（对齐 antd 的 Demo 预览体验） */
export function Demo({ demo }: { demo: DemoDef }) {
  const [showCode, setShowCode] = useState(false);
  return (
    <article className="doc-demo">
      <h3 style={{ margin: "var(--space-md) var(--space-lg) 0" }}>{demo.title}</h3>
      {demo.description && (
        <p style={{ margin: "var(--space-xs) var(--space-lg) 0", color: "var(--color-text-muted)", fontSize: "var(--text-sm)" }}>
          {demo.description}
        </p>
      )}
      <div className="doc-demo-canvas" style={{ marginTop: "var(--space-md)" }}>
        {demo.render()}
      </div>
      <div className="doc-demo-footer">
        <button type="button" className="doc-demo-toggle" onClick={() => setShowCode((v) => !v)}>
          {showCode ? "收起源码" : "查看源码"}
        </button>
      </div>
      {showCode && <CodeBlock code={demo.code} />}
    </article>
  );
}

/** 属性表（对齐 antd 的 API 表：参数 / 说明 / 类型 / 默认值） */
export function PropsTable({ rows }: { rows: PropRow[] }) {
  return (
    <div className="doc-table-wrap">
      <table className="doc-table">
        <thead>
          <tr>
            <th>参数</th>
            <th>说明</th>
            <th>类型</th>
            <th>默认值</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <td>
                <code>{row.name}</code>
                {row.required && <span className="doc-required" title="必填">*</span>}
              </td>
              <td>{row.description}</td>
              <td><code>{row.type}</code></td>
              <td>{row.default ? <code>{row.default}</code> : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ApiBlocks({ sections }: { sections: ApiSection[] }) {
  return (
    <>
      {sections.map((sec) => (
        <section key={sec.section}>
          <h3>{sec.section}</h3>
          <PropsTable rows={sec.rows} />
        </section>
      ))}
    </>
  );
}
