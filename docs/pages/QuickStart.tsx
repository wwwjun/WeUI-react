import { CodeBlock } from "../blocks";

export function QuickStartPage() {
  return (
    <>
      <h1>快速上手</h1>
      <p className="doc-lead">
        包名 <code>@weui-skill/react</code>（尚未发布到 npm，可在仓库内开发与构建）。
        组件不自带样式，需要引入<strong>组件样式</strong>和一份<strong>主题文件</strong>。
      </p>

      <h2>安装</h2>
      <p>组件库以 npm workspaces 组织在仓库内。在仓库根目录：</p>
      <CodeBlock code={`npm install\nnpm run build   # 产出 dist/（组件 + 样式 + 主题）`} />

      <h2>引入样式与主题</h2>
      <p>
        使用方引入两份 CSS：<code>@weui-skill/react/style.css</code>（组件样式）与
        <code>@weui-skill/react/themes/song-aesthetic.css</code>（宋代美学主题，由 token 源生成，不手改）：
      </p>
      <CodeBlock code={`import { Button } from "@weui-skill/react";
import "@weui-skill/react/style.css";
import "@weui-skill/react/themes/song-aesthetic.css";

<Button variant="primary" size="md">保存</Button>;`} />

      <h2>按需引入</h2>
      <p>
        组件产物保留 ES 模块结构，具名导入可被 Vite / webpack tree-shaking；按需的关键在样式。
        除上面的全量 <code>style.css</code> 外，还有两种按需方式（任选其一，主题仍需引入一次）：
      </p>
      <p>
        <strong>Vite 自动按需</strong>：配置 <code>@weui-skill/react/vite</code> 插件，导入哪些组件就只带哪些组件的样式：
      </p>
      <CodeBlock code={`// vite.config.ts
import { weuiReactStyles } from "@weui-skill/react/vite";

export default defineConfig({ plugins: [react(), weuiReactStyles()] });

// 业务代码只需：
import { Button } from "@weui-skill/react";
import "@weui-skill/react/themes/song-aesthetic.css";`} />
      <p>
        <strong>逐组件子路径（任意打包器）</strong>：子路径名与导出组件名一致，组件样式已包含 base 与依赖组件样式：
      </p>
      <CodeBlock code={`import { Button } from "@weui-skill/react/Button";
import "@weui-skill/react/Button/style.css";
import "@weui-skill/react/themes/song-aesthetic.css";`} />

      <h2>深浅模式切换</h2>
      <p>
        深浅切换只需在 <code>&lt;html&gt;</code> 上改 <code>data-theme</code>，只换 token 值，不改布局、间距、字号与结构：
      </p>
      <CodeBlock code={`import { applyTheme } from "@weui-skill/react";

applyTheme("dark");   // 切到深色，并写入 localStorage
applyTheme("light");`} />
      <p>
        要在首次渲染前就定好深浅、避免闪烁，把初始化脚本内联到 <code>&lt;head&gt;</code> 里
        （先读本地存储，没有记录时跟随系统偏好；在 React 挂载之前执行，所以不能放进组件里）：
      </p>
      <CodeBlock code={`import { themeInitScript } from "@weui-skill/react";

<script dangerouslySetInnerHTML={{ __html: themeInitScript() }} />`} />

      <h2>约定速览</h2>
      <p>写业务代码前，先了解几条贯穿全库的约定（详见各组件文档）：</p>
      <ul>
        <li>
          <strong>尺寸与变体</strong>：控件用 <code>size="sm | md | lg"</code> 三档；
          颜色语义不单独拆 <code>tone</code>，直接用规范变体名（如 Button 的
          <code>primary | secondary | ghost | danger</code>）。
        </li>
        <li>
          <strong>回调签名</strong>：回调统一 <code>onXxx</code>；选择类组件的
          <code>onChange</code> 是 <code>(next, prev)</code> 双参数。
        </li>
        <li>
          <strong>受控与非受控</strong>：值类组件同时支持 <code>value</code> / <code>defaultValue</code>；
          开关类浮层用 <code>open</code> / <code>defaultOpen</code>。
        </li>
        <li>
          <strong>类名</strong>：内部使用 <code>ax-</code> 前缀 + BEM，状态类 <code>is-*</code>；
          深度定制样式时以此为锚点，但优先考虑传参而非覆盖。
        </li>
      </ul>
    </>
  );
}
