import { useMemo, useState, type ReactNode } from "react";
import { Switch, applyTheme, getTheme } from "../src/index";
import { categories, componentMeta, allComponentIds } from "./registry";

function ThemeToggle() {
  const [dark, setDark] = useState(() => getTheme() === "dark");
  return (
    <Switch
      checked={dark}
      onChange={(e) => {
        setDark(e.target.checked);
        applyTheme(e.target.checked ? "dark" : "light");
      }}
    >
      深色
    </Switch>
  );
}

function Sidebar({ route }: { route: string }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const filtered = useMemo(
    () =>
      categories
        .map((cat) => ({
          ...cat,
          components: q
            ? cat.components.filter(
                (id) =>
                  id.toLowerCase().includes(q) ||
                  (componentMeta[id]?.subtitle ?? "").includes(query.trim()),
              )
            : cat.components,
        }))
        .filter((cat) => cat.components.length > 0),
    [q, query],
  );

  return (
    <nav className="doc-sidebar" aria-label="文档目录">
      <div className="doc-menu-search">
        <input
          type="search"
          placeholder="搜索组件…"
          aria-label="搜索组件"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <ul className="doc-menu">
        <li><a href="#/" className={route === "" ? "is-active" : ""}>介绍</a></li>
        <li><a href="#/quick-start" className={route === "quick-start" ? "is-active" : ""}>快速上手</a></li>
        <li><a href="#/theming" className={route === "theming" ? "is-active" : ""}>主题定制</a></li>
        <li><a href="#/components" className={route === "components" ? "is-active" : ""}>组件总览</a></li>
      </ul>
      {filtered.map((cat) => (
        <div key={cat.id}>
          <div className="doc-menu-group">
            <span className="doc-menu-group-title">{cat.title}</span>
          </div>
          <ul className="doc-menu">
            {cat.components.map((id) => {
              const meta = componentMeta[id];
              return (
                <li key={id}>
                  <a href={`#/components/${id}`} className={route === `components/${id}` ? "is-active" : ""}>
                    <span>{meta?.title || id}</span>
                    <span className="doc-menu-zh">{meta?.subtitle}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function DocShell({ route, children }: { route: string; children: ReactNode }) {
  return (
    <>
      <header className="doc-header">
        <a className="doc-logo" href="#/">
          WeUI React <small>宋代美学 · React 组件库</small>
        </a>
        <nav className="doc-nav" aria-label="站点导航">
          <a href="#/" className={route === "" ? "is-active" : ""}>指南</a>
          <a href="#/components" className={route.startsWith("components") ? "is-active" : ""}>组件</a>
        </nav>
        <div className="doc-header-right">
          <a className="doc-github" href="https://github.com/wwwjun/WeUI-skill" target="_blank" rel="noreferrer">
            GitHub
          </a>
          <ThemeToggle />
        </div>
      </header>
      <div className="doc-body">
        <Sidebar route={route} />
        <main className="doc-main">
          <div className="doc-content">{children}</div>
        </main>
      </div>
    </>
  );
}

/** 组件页底部的上一页 / 下一页 */
export function PrevNext({ currentId }: { currentId: string }) {
  const index = allComponentIds.indexOf(currentId);
  if (index < 0) return null;
  const prev = index > 0 ? allComponentIds[index - 1] : null;
  const next = index < allComponentIds.length - 1 ? allComponentIds[index + 1] : null;
  const name = (id: string) => componentMeta[id]?.title || id;
  return (
    <div className="doc-prev-next">
      {prev ? <a href={`#/components/${prev}`}>← {name(prev)}</a> : <span />}
      {next ? (
        <a href={`#/components/${next}`} style={{ textAlign: "right" }}>
          {name(next)} →
        </a>
      ) : (
        <span />
      )}
    </div>
  );
}
