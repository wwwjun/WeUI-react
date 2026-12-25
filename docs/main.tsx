import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../src/styles/style.css";
import "../src/styles/themes/song-aesthetic.css";
import "./docs.css";
import { DocShell } from "./shell";
import { useHashRoute } from "./router";
import { HomePage } from "./pages/Home";
import { QuickStartPage } from "./pages/QuickStart";
import { ThemingPage } from "./pages/Theming";
import { ComponentsOverviewPage } from "./pages/ComponentsOverview";
import { ComponentPage } from "./pages/ComponentPage";
import { registerMeta } from "./registry";
import { componentsMeta } from "./content";
import { THEME_ATTRIBUTE, getTheme } from "../src/index";

// 与 playground 相同的初始主题判断顺序
document.documentElement.setAttribute(THEME_ATTRIBUTE, getTheme());
registerMeta(componentsMeta);

function DocsApp() {
  const route = useHashRoute();
  if (route.startsWith("components/")) {
    const id = route.slice("components/".length);
    return (
      <DocShell route={route}>
        <ComponentPage id={id} />
      </DocShell>
    );
  }
  if (route === "quick-start") {
    return <DocShell route={route}><QuickStartPage /></DocShell>;
  }
  if (route === "theming") {
    return <DocShell route={route}><ThemingPage /></DocShell>;
  }
  if (route === "components") {
    return <DocShell route={route}><ComponentsOverviewPage /></DocShell>;
  }
  return <DocShell route={route}><HomePage /></DocShell>;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <DocsApp />
  </StrictMode>,
);
