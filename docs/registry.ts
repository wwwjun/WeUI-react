import type { CategoryMeta, ComponentMeta } from "./types";

/** 组件按类别分组，菜单与总览页共用；id 是路由 slug */
export const categories: CategoryMeta[] = [
  {
    id: "layout",
    title: "布局",
    components: ["space", "grid", "layout"],
  },
  {
    id: "navigation",
    title: "导航",
    components: ["tabs", "breadcrumb", "pagination", "menu", "anchor"],
  },
  {
    id: "basic",
    title: "基础",
    components: ["icon", "button", "link", "spinner", "input", "textarea", "check", "switch", "tag", "divider", "typography"],
  },
  {
    id: "display",
    title: "数据展示",
    components: [
      "avatar", "badge", "card", "alert", "empty", "kbd", "list", "accordion",
      "steps", "progress", "skeleton", "statistic", "timeline", "descriptions", "result",
    ],
  },
  {
    id: "overlay",
    title: "浮层与反馈",
    components: ["dropdown", "tooltip", "popover", "popconfirm", "select", "modal", "drawer", "toast", "notification"],
  },
  {
    id: "form",
    title: "表单与选择",
    components: ["segmented", "rate", "slider", "input-number", "search", "autocomplete", "upload", "form", "field"],
  },
  {
    id: "complex",
    title: "复杂控件",
    components: ["calendar", "date-picker", "range-picker", "tree", "tree-select", "cascader", "transfer", "table"],
  },
  {
    id: "misc",
    title: "媒体与其他",
    components: ["image", "carousel", "time-picker", "back-top", "float-button", "banner"],
  },
];

/** 每个组件的路由元信息；title/subtitle 由 content/index.ts 在启动时注册 */
export const componentMeta: Record<string, ComponentMeta> = Object.fromEntries(
  categories.flatMap((cat) => cat.components.map((id) => [id, { id, category: cat.id, title: "", subtitle: "" } as ComponentMeta])),
);

/** 由内容文件回填中文名等元信息；content/index.ts 在加载时调用 */
export function registerMeta(meta: Record<string, { title: string; subtitle: string }>) {
  for (const [id, m] of Object.entries(meta)) {
    const target = componentMeta[id];
    if (target) {
      target.title = m.title;
      target.subtitle = m.subtitle;
    }
  }
}

/** 平铺所有组件 id，用于上一页/下一页与总览页 */
export const allComponentIds: string[] = categories.flatMap((c) => c.components);
