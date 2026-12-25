import { categories, componentMeta } from "../registry";

export function ComponentsOverviewPage() {
  return (
    <>
      <h1>组件总览</h1>
      <p className="doc-lead">
        68 个导出组件，按 WeUI-skill 规范包的 58 类组件契约组织（部分页面包含多个导出，如 Typography 与 FloatButton）。
      </p>
      {categories.map((cat) => (
        <section key={cat.id}>
          <h2 style={{ padding: 0 }}>{cat.title}</h2>
          <ul className="doc-overview-grid">
            {cat.components.map((id) => {
              const meta = componentMeta[id];
              return (
                <li key={id}>
                  <a href={`#/components/${id}`}>
                    <strong>{meta?.title || id}</strong>
                    <span>{meta?.subtitle}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}
