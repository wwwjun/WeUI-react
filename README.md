# WeUI-react · 宋代美学 React 组件库

> 按浓度的语义 token 落地的 React 组件库：**68 个导出组件，覆盖 WeUI-skill 规范 58 类组件契约的全部 58 类**。
> 样式只引用语义 token，换风格只换主题文件；深浅模式只换 token 值，不改布局、间距、字号与结构。

本仓库自 [WeUI-skill](https://github.com/wwwjun/WeUI-skill)（平台中立的 UI 设计规范包）迁出独立维护：组件实现、测试与构建在此仓库，设计规范（`styles/<风格>/style.md` + `references/components.md`）仍在规范包内。

## 在线文档

组件库配套文档站（antd 风格：介绍 / 快速上手 / 主题定制 / 组件总览 / 每个组件的实时示例与 API 表）：

- **在线地址（GitHub Pages）**：https://wwwjun.github.io/WeUI-react/ （推送 main 后由 `.github/workflows/docs.yml` 部署 `site/`，也可手动触发 workflow_dispatch）
- **WeUI 生态总览**：https://wwwjun.github.io/WeUI-skill/ （与 Vue / Svelte / Core / Styles / Skill 一页切换）

```bash
npm run docs        # 本地开发（http://localhost:5173）
npm run docs:build  # 构建到 docs/dist/
DOCS_BASE=/WeUI-react/ npm run docs:build  # 构建子路径版静态站（GitHub Pages 用）
# 把 docs/dist 同步到 site/ 后提交，推送 main 即自动部署
```

源码在 `docs/`：`pages/` 是指南页，`content/` 是按类别组织的组件文档（`basic` / `layout` / `display` / `navigation` / `overlay` / `form` / `complex` / `misc`），演示直接引用 `src/` 组件源码实时渲染。线上地址见上（`docs/dist` 静态部署），也可从 WeUI 生态总览页直接切换打开。

## 安装与用法

包名 `@weui-skill/react`（尚未发布到 npm，可在仓库内开发与构建）。组件不自带样式，需要引入组件样式和一份主题文件；深浅切换只需在 `<html>` 上改 `data-theme`：

```tsx
import { Button, applyTheme } from "@weui-skill/react";
import "@weui-skill/react/style.css";
import "@weui-skill/react/themes/song-aesthetic.css";

<Button variant="primary" size="md">保存</Button>;

applyTheme("dark"); // 只换 token 值，不改布局、间距、字号与结构
```

要在首次渲染前就定好深浅、避免闪烁，把初始化脚本内联到 `<head>` 里（先读本地存储，没有记录时跟随系统偏好；在 React 挂载之前执行，所以不能放进组件里）：

```tsx
<script dangerouslySetInnerHTML={{ __html: themeInitScript() }} />
```

## 按需引入

构建产物保留 ES 模块结构（`dist/components/<Dir>/<File>.js`），**具名导入本身可被 Vite / webpack tree-shaking**；按需的关键在样式（`style.css` 是全量样式）。三种方式任选其一：

**1. Vite 项目自动按需（推荐）**：加一个插件，导入哪些组件就只带哪些组件的 JS 与样式，不用手写样式引入（主题仍需引入一次）：

```ts
// vite.config.ts
import { weuiReactStyles } from "@weui-skill/react/vite";

export default defineConfig({ plugins: [react(), weuiReactStyles()] });
```

```tsx
import { Button } from "@weui-skill/react";
import "@weui-skill/react/themes/song-aesthetic.css";
```

**2. 逐组件子路径（任意打包器，显式声明）**：每个导出组件都有与组件同名的子路径；样式文件已包含 `base.css` 与它的依赖闭包（如 Button 带 Spinner、Input 带 Field）：

```tsx
import { Button } from "@weui-skill/react/Button";
import "@weui-skill/react/Button/style.css";
import "@weui-skill/react/themes/song-aesthetic.css";
```

**3. 全量样式（原有方式，保持兼容）**：`import "@weui-skill/react/style.css"` 一次引入全部组件样式，JS 仍可 tree-shaking。

说明：组件 JS 不 import CSS，纯 Node / SSR 环境直接导入组件不会因样式加载失败；主题文件（`@weui-skill/react/themes/*.css`）是全局 token，不随组件拆分，始终在应用入口引入一次。

## 已实现组件

- 基础：Button、Link、Spinner、Input、Textarea、Checkbox（含 CheckGroup）、Radio、Switch、Tag、Divider、Icon
- 排版与布局：Title、Text、Paragraph、Code、Mark、CopyButton、Space、Row、Col、Layout（Header / Sider / Content / Footer）
- 展示：Avatar（含 AvatarGroup）、Badge、Card、Alert、Empty、Kbd、List、Accordion、Steps、Progress、Skeleton、Statistic、Timeline、Descriptions、Result
- 导航：Tabs、Breadcrumb、Pagination、Menu
- 浮层：Dropdown、Tooltip、Popover、Popconfirm、Select、Modal、Drawer、Toast、Notification
- 表单与选择：Segmented、Rate、Slider、InputNumber、Search、AutoComplete、Upload、Form（含 FormGroup）、Field
- 复杂控件：Calendar、DatePicker、Tree、TreeSelect、Cascader、Transfer、Table（含排序 / 树数据 / 虚拟滚动 / 列设置持久化）
- 其余：Anchor（滚动联动高亮）、Carousel（自动播放 / 暂停）、Image（失败重试 / 预览）、TimePicker（时 / 分双列面板）、BackTop、FloatButton（含 FloatButtonGroup）、Banner（关闭偏好持久化）

## 约定

- **主题文件由 token 源生成，不手改**：`npm run themes` 把 `tokens/song-aesthetic/theme.css`（固化自 WeUI-skill 规范包 `styles/song-aesthetic/preview/theme.css`，其取值唯一来源是规范 style.md 的 Token 表）与组件变量 `src/styles/recipes/song-aesthetic.css` 合成为 `src/styles/themes/song-aesthetic.css`（生成物不入库，开发、测试、构建前都会自动重新生成）。**规范包升级 token 后需同步 `tokens/<风格>/theme.css`，再重新生成主题**。
- **样式只写一份，且只引用语义 token**（如 `var(--color-action)`），不写字面色值、阴影和字面尺寸。`npm run verify`（`scripts/verify-css.mjs`）会逐条声明检查，违反即报错；组件样式引用的变量如果在主题里没有定义，同样报错。
- **每个组件一个目录**：`src/components/<Name>/` 下放组件实现、样式和测试。
- **命名沿用规范包 `references/implementation.md`**：`ax-` 前缀 + BEM 类名、`is-*` 状态类、`size` / `variant` 属性、`onXxx` 回调。有一处不同：颜色语义没有单独拆成 `tone`，而是直接使用规范里的变体名（如 Button 的 `primary | secondary | ghost | danger`），因为宋代美学规范没有定义 warning / success 语义的控件。
- **构建后自检入口**：`npm run build` 会核对包的入口与导出映射都指向实际存在的文件，否则构建失败。
- **按需入口由脚本生成，不手写**：`scripts/build-entries.mjs` 在构建时按 `src/index.ts` 的组件导出生成 `dist/<Name>/{index.js,index.d.ts,style.css}`；样式闭包通过扫描源码相对 import 递归得到，新增组件只需照常登记 `src/index.ts` 与 `src/styles/style.css`。每个目录只应有一个 `.css`（多 CSS 的目录如 `DatePicker/` 在脚本的 `special` 表里显式指定）。

## 开发

```bash
npm install              # 安装开发依赖（需要 Node 22.22.2+、24.15.0+ 或 26+，受测试依赖 jsdom 限制）
npm run themes           # 生成主题文件
npm run verify           # 组件样式校验
npm run dev              # 开发预览（playground 渲染全部导出组件）
npm run typecheck        # 类型检查
npm run test             # 单元测试
npm run build            # 构建、生成类型声明并自检入口
```

## 尚未实现

- 极简风格主题（规范包已有极简风格定义，`tokens/` 下补 token 源与 recipes 即可）。
- 发布到 npm。

规范与设计决策的完整交接记录见 [PROGRESS.md](PROGRESS.md)。
