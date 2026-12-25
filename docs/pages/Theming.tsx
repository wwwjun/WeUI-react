import { CodeBlock, PropsTable } from "../blocks";

export function ThemingPage() {
  return (
    <>
      <h1>主题定制</h1>
      <p className="doc-lead">
        组件样式只引用语义 token，不写字面色值、阴影和字面尺寸——换风格只换主题文件。
        主题文件由脚本从 token 源生成，<strong>不手改</strong>。
      </p>

      <h2>主题文件是怎么来的</h2>
      <p>
        <code>npm run themes</code> 把 <code>tokens/song-aesthetic/theme.css</code>
        （固化自 WeUI-skill 规范包 <code>styles/song-aesthetic/preview/theme.css</code>，
        其取值唯一来源是规范 style.md 的 Token 表）与组件变量
        <code>src/styles/recipes/song-aesthetic.css</code> 合成为
        <code>src/styles/themes/song-aesthetic.css</code>（生成物不入库）。
        规范包升级 token 后需同步 <code>tokens/&lt;风格&gt;/theme.css</code>，再重新生成主题。
      </p>
      <CodeBlock code={`tokens/song-aesthetic/theme.css        # token 源（深浅两套）
src/styles/recipes/song-aesthetic.css  # 组件字面取值变量
          ↓ npm run themes
src/styles/themes/song-aesthetic.css   # 生成物：开发 / 测试 / 构建前自动重新生成`} />

      <h2>可用的语义 token</h2>
      <p>组件样式只允许引用以下几类 token（校验脚本 <code>npm run verify</code> 会逐条声明检查）：</p>
      <div className="doc-table-wrap">
        <table className="doc-table">
          <thead>
            <tr><th>类别</th><th>变量</th><th>说明</th></tr>
          </thead>
          <tbody>
            <tr><td>颜色</td><td><code>--color-*</code></td><td>action / danger / success / warning / text / surface / bg / border / scrim 等</td></tr>
            <tr><td>间距</td><td><code>--space-*</code></td><td>xs / sm / md / lg / xl 阶梯</td></tr>
            <tr><td>字号</td><td><code>--text-*</code></td><td>xs / sm / md / lg / xl 六档</td></tr>
            <tr><td>尺寸</td><td><code>--size-*</code></td><td>控件高、图标尺寸、最小触控区</td></tr>
            <tr><td>层级</td><td><code>--z-*</code></td><td>sticky / dropdown / tooltip / overlay / modal / toast</td></tr>
            <tr><td>阴影</td><td><code>--elevation-*</code></td><td>sm / md / lg 三档（浮层专用）</td></tr>
            <tr><td>动效</td><td><code>--motion-*</code></td><td>fast / base / slow 时长与缓动</td></tr>
            <tr><td>字体</td><td><code>--font-*</code></td><td>heading（宋体）/ body / mono</td></tr>
          </tbody>
        </table>
      </div>
      <p>
        组件表里无法用 token 表达的取值（如 8px 状态圆点、16px 徽标高）在 recipes 文件里以组件变量登记
        （如 <code>--dropdown-min</code>），再重新生成主题。
      </p>

      <h2>换一套风格</h2>
      <p>
        新风格 = 一份新的 <code>tokens/&lt;风格&gt;/theme.css</code> + 一份 recipes；
        组件样式不动。目前实现了宋代美学（<code>song-aesthetic</code>），极简风格
        （<code>minimal</code>）规范包已有定义，待实现。
      </p>

      <h2>深浅模式</h2>
      <p>
        深浅两套取值都写在主题文件里，由 <code>&lt;html&gt;</code> 的 <code>data-theme</code> 属性切换。
        运行时用库导出的工具函数切换（见快速上手）。注意一个已知细节：
        token 源只在深色块声明了 <code>color-scheme: dark</code>，浅色 <code>:root</code> 缺
        <code>color-scheme: light</code>——系统深色外观而页面切到浅色主题时，原生控件仍按深色绘制。
      </p>

      <h2>校验</h2>
      <PropsTable
        rows={[
          { name: "npm run verify", type: "脚本", description: "逐条声明检查组件样式：不得出现字面色值、手写阴影、未走变量的字面尺寸、未定义变量；style.css 必须引入全部组件 CSS；主题文件过期会告警。" },
          { name: "npm run themes", type: "脚本", description: "从 token 源重新生成主题文件；改过 recipes 或 tokens 后必须执行。" },
        ]}
      />
    </>
  );
}
