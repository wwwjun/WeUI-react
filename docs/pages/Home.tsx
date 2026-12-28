import { Link, Button, Tag, Alert } from "../../src/index";

export function HomePage() {
  return (
    <>
      <div className="doc-hero">
        <h1>Ant Design 的组件清单 · 宋代美学的气质</h1>
        <p className="doc-lead">
          WeUI React 是一套按「浓度的语义 token」落地的 React 组件库：<strong>68 个导出组件</strong>，
          完整覆盖 WeUI-skill 规范包定义的 58 类组件契约。样式只引用语义 token，
          换风格只换主题文件；深浅模式只换 token 值，不改布局、间距、字号与结构。
        </p>
      </div>

      <h2>设计原则</h2>
      <ul className="doc-hero-features">
        <li>
          <strong>素以为绚</strong>
          <span style={{ color: "var(--color-text-muted)", fontSize: "var(--text-sm)" }}>
            颜色低饱和、克制用色；动效轻量（透明度与 1px 位移），不喧宾夺主。
          </span>
        </li>
        <li>
          <strong>字为骨</strong>
          <span style={{ color: "var(--color-text-muted)", fontSize: "var(--text-sm)" }}>
            标题用宋体（衬线），正文用无衬线；六档字号阶梯，层次靠字重与留白而非颜色。
          </span>
        </li>
        <li>
          <strong>线为界</strong>
          <span style={{ color: "var(--color-text-muted)", fontSize: "var(--text-sm)" }}>
            组件以 1px 边线与留白分区，几乎不使用阴影；层级用 <code>--elevation-*</code> 与 <code>--z-*</code>。
          </span>
        </li>
        <li>
          <strong>Token 即真相</strong>
          <span style={{ color: "var(--color-text-muted)", fontSize: "var(--text-sm)" }}>
            组件样式禁止字面色值/尺寸，一律引用语义 token；校验脚本逐条检查。
          </span>
        </li>
      </ul>

      <h2>组件丰富度</h2>
      <p>
        从基础的 <Link href="#/components/button">Button</Link>、<Link href="#/components/input">Input</Link>，
        到复杂控件 <Link href="#/components/table">Table</Link>（排序 / 树数据 / 虚拟滚动 / 列设置持久化）、
        <Link href="#/components/cascader">Cascader</Link>、<Link href="#/components/transfer">Transfer</Link>，
        以及 <Link href="#/components/date-picker">DatePicker</Link>、<Link href="#/components/calendar">Calendar</Link> 等日期控件，
        覆盖表单输入、数据展示、导航与反馈等常用场景，全部按统一的语义 token 与规范实现。
      </p>
      <div className="doc-demo-canvas" style={{ border: "var(--border-thin) solid var(--color-border)", borderRadius: "var(--radius-md)", marginBottom: "var(--space-lg)" }}>
        <Button variant="primary">保存</Button>
        <Button>取消</Button>
        <Button variant="danger">删除</Button>
        <Tag variant="soft">北宋</Tag>
        <Tag>山水</Tag>
        <Tag variant="solid">精选</Tag>
      </div>

      <h2>无障碍优先</h2>
      <p>
        每个组件在实现时都对照规范包的 a11y 验收清单编写键盘交互与 ARIA 语义：
        Tabs / Accordion 的 roving tabindex 漫游、Modal / Drawer 的焦点锁与滚动锁、
        Popover / Dropdown 的 Esc 与点击外部关闭、统计数值的趋势强制带「上升 / 下降」文字等，
        并且 396 个单元测试全部通过（见仓库 <code>PROGRESS.md</code>）。
      </p>
      <Alert variant="info" title="适用场景">
        内容型中后台、展览展示与阅读类界面。若你需要高信息密度的仪表盘，本库的克制取值同样适用，但复杂图表请自行补充。
      </Alert>
    </>
  );
}
