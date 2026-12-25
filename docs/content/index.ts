import type { DocEntry } from "../types";
import { registerMeta } from "../registry";
import { basicDocs } from "./basic";
import { layoutDocs } from "./layout";
import { displayDocs } from "./display";
import { navigationDocs } from "./navigation";
import { overlayDocs } from "./overlay";
import { formDocs } from "./form";
import { complexDocs } from "./complex";
import { miscDocs } from "./misc";

/** 全部组件文档，键为路由 slug */
export const docs: Record<string, DocEntry> = {
  ...basicDocs,
  ...layoutDocs,
  ...displayDocs,
  ...navigationDocs,
  ...overlayDocs,
  ...formDocs,
  ...complexDocs,
  ...miscDocs,
};

/** 菜单与总览页用的中文名元信息（从 docs 派生） */
export const componentsMeta: Record<string, { title: string; subtitle: string }> = Object.fromEntries(
  Object.entries(docs).map(([id, doc]) => [id, { title: doc.title, subtitle: doc.subtitle }]),
);

registerMeta(componentsMeta);
