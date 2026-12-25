import { useEffect, useState } from "react";

export interface Route {
  /** "" | "quick-start" | "theming" | "components" | "components/<id>" */
  path: string;
}

function parseHash(): string {
  const raw = window.location.hash.replace(/^#\/?/, "");
  return raw.replace(/\/+$/, "");
}

export function useHashRoute(): string {
  const [path, setPath] = useState(parseHash);
  useEffect(() => {
    const onChange = () => {
      setPath(parseHash());
      // 路由切换回到页首；带 #anchor 的纯页内跳转不触发 hashchange 之外的路由变化
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return path;
}

export function navigate(to: string) {
  window.location.hash = to.startsWith("/") ? to : `/${to}`;
}
