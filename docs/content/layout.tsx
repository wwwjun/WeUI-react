import { Space, Row, Col, Layout, Text } from "../../src/index";
import type { DocEntry } from "../types";

const cell = (label: string) => (
  <div style={{ background: "var(--color-surface-muted)", padding: "var(--space-sm)", textAlign: "center", fontSize: "var(--text-sm)" }}>{label}</div>
);

const menuItem = (label: string, active = false) => (
  <span
    style={
      active
        ? { fontSize: "var(--text-sm)", fontWeight: "var(--weight-medium)", color: "var(--color-action)" }
        : { fontSize: "var(--text-sm)", color: "var(--color-text-muted)" }
    }
  >
    {label}
  </span>
);

const mutedLine = { fontSize: "var(--text-sm)", color: "var(--color-text-muted)", lineHeight: "var(--leading-normal)", maxWidth: "46em" } as const;

const frame = { border: "var(--border-thin) solid var(--color-border)", borderRadius: "var(--radius-lg)", overflow: "hidden", background: "var(--color-surface)" } as const;

const space: DocEntry = {
  id: "space",
  title: "Space",
  subtitle: "间距",
  description: "以间距阶梯或自定义数值统一排布相邻元素；包装层 display: contents，可参与父级 flex gap。",
  demos: [
    {
      title: "方向 / 换行 / 分隔 / 对齐",
      code: `<Space size="md" split="·">\n  <Text size="sm">竖排</Text>\n  <Text size="sm">横排</Text>\n  <Text size="sm">带分隔</Text>\n</Space>\n<Space size={[16, 8]} wrap>\n  <Text size="sm">水平 16</Text>\n  <Text size="sm">垂直 8</Text>\n</Space>`,
      render: () => (
        <>
          <Space size="md" split="·">
            <Text size="sm">竖排</Text>
            <Text size="sm">横排</Text>
            <Text size="sm">带分隔</Text>
          </Space>
          <Space size={[16, 8]} wrap>
            <Text size="sm">水平 16</Text>
            <Text size="sm">垂直 8</Text>
            <Text size="sm">换行排布</Text>
          </Space>
          <Space direction="vertical" size="sm" align="start">
            <Text size="sm">第一行（start 对齐）</Text>
            <Text size="sm">第二行</Text>
          </Space>
        </>
      ),
    },
  ],
  api: [
    {
      section: "SpaceProps",
      rows: [
        { name: "size", type: '"2xs"…"xl" | number | [number, number]', default: '"sm"', description: "间距阶梯（space token）；或像素数、[水平, 垂直] 像素元组" },
        { name: "direction", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "排列方向" },
        { name: "wrap", type: "boolean", default: "false", description: "允许换行（仅水平方向有意义）" },
        { name: "align", type: '"start" | "center" | "end" | "baseline"', default: '"center"', description: "交叉轴对齐" },
        { name: "split", type: "ReactNode", description: "相邻子项之间插入的分隔内容" },
      ],
    },
  ],
};

const grid: DocEntry = {
  id: "grid",
  title: "Grid",
  subtitle: "栅格（Row / Col）",
  description: "12 列栅格：gutter 阶梯或像素值控制间距；Col 支持 offset 偏移与 xs/sm/md/lg 响应式跨列。",
  demos: [
    {
      title: "12 列布局",
      code: `<Row gutter="md">\n  <Col span={6}>…</Col>\n  <Col span={6}>…</Col>\n</Row>\n<Row gutter="md">\n  <Col span={4}>…</Col>\n  <Col span={8}>…</Col>\n</Row>`,
      render: () => (
        <div style={{ width: "100%", display: "grid", gap: "var(--space-sm)" }}>
          <Row gutter="md">
            <Col span={6}>{cell("span 6")}</Col>
            <Col span={6}>{cell("span 6")}</Col>
          </Row>
          <Row gutter="md">
            <Col span={4}>{cell("span 4")}</Col>
            <Col span={8}>{cell("span 8")}</Col>
          </Row>
        </div>
      ),
      block: true,
    },
    {
      title: "偏移与响应式",
      description: "offset 空出左侧列；xs/sm/md/lg 按 <576 / ≥576 / ≥768 / ≥992 断点覆盖跨列数，窄屏默认堆叠。",
      code: `<Row gutter="md">\n  <Col span={4} offset={4}>offset 4</Col>\n  <Col span={4}>…</Col>\n</Row>\n<Row gutter="md">\n  <Col xs={12} sm={6} md={4} lg={3}>响应</Col>\n  <Col xs={12} sm={6} md={8} lg={9}>响应</Col>\n</Row>`,
      render: () => (
        <div style={{ width: "100%", display: "grid", gap: "var(--space-sm)" }}>
          <Row gutter="md">
            <Col span={4} offset={4}>{cell("offset 4 + span 4")}</Col>
            <Col span={4}>{cell("span 4")}</Col>
          </Row>
          <Row gutter="md">
            <Col xs={12} sm={6} md={4} lg={3}>{cell("12/6/4/3")}</Col>
            <Col xs={12} sm={6} md={8} lg={9}>{cell("12/6/8/9")}</Col>
          </Row>
        </div>
      ),
      block: true,
    },
  ],
  api: [
    {
      section: "RowProps",
      rows: [
        { name: "gutter", type: '"xs"…"xl" | number | [number, number]', default: '"md"', description: "间距：阶梯、像素数或 [水平, 垂直] 像素元组" },
      ],
    },
    {
      section: "ColProps",
      rows: [
        { name: "span", type: "1–12", default: "12", description: "占列数，默认整行" },
        { name: "offset", type: "0–11", default: "0", description: "左侧空出的列数" },
        { name: "xs / sm / md / lg", type: "1–12", description: "<576 / ≥576 / ≥768 / ≥992 断点下的跨列数；未设置的断点窄屏堆叠为 12" },
      ],
    },
  ],
};

const layout: DocEntry = {
  id: "layout",
  title: "Layout",
  subtitle: "页面布局",
  description: "Header / Sider / Content / Footer 四个分区；子级含 Sider 时自动切换为横向骨架。",
  demos: [
    {
      title: "经典骨架（含侧栏）",
      description: "Header / Sider / Content / Footer；子级含 Sider 时自动切换为横向骨架，窄屏侧栏回到内容上方。",
      code: `<Layout>\n  <Layout.Header>页头：站名 + 导航</Layout.Header>\n  <Layout>\n    <Layout.Sider>侧栏：筛选菜单</Layout.Sider>\n    <Layout.Content>内容区</Layout.Content>\n  </Layout>\n  <Layout.Footer>页脚</Layout.Footer>\n</Layout>`,
      render: () => (
        <div style={{ ...frame, width: "100%" }}>
          <Layout style={{ minHeight: 320 }}>
            <Layout.Header
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 var(--space-lg)",
                minHeight: 52,
                borderBottom: "var(--border-thin) solid var(--color-border)",
              }}
            >
              <span style={{ fontFamily: "var(--font-heading)", fontSize: "var(--text-md)", fontWeight: "var(--weight-medium)", letterSpacing: "0.08em" }}>
                画库
              </span>
              <Space size="md" split="·">
                <Text size="sm" type="muted">馆藏</Text>
                <Text size="sm" type="muted">展讯</Text>
                <Text size="sm" type="muted">考据</Text>
              </Space>
            </Layout.Header>
            <Layout>
              <Layout.Sider
                width={148}
                style={{
                  padding: "var(--space-md) var(--space-md)",
                  background: "var(--color-surface-muted)",
                }}
              >
                <Space direction="vertical" size="sm">
                  {menuItem("全部", true)}
                  {menuItem("山水")}
                  {menuItem("花鸟")}
                  {menuItem("人物")}
                  {menuItem("书法")}
                </Space>
              </Layout.Sider>
              <Layout.Content style={{ padding: "var(--space-lg)" }}>
                <div style={{ marginBottom: "var(--space-xs)", fontFamily: "var(--font-heading)", fontSize: "var(--text-md)", fontWeight: "var(--weight-medium)" }}>
                  宋人山水十二景
                </div>
                <div style={mutedLine}>
                  佚名，绢本设色。此卷分十二段，写江南四季晨昏之景，笔墨温润。
                </div>
                <Row gutter="md">
                  <Col span={6}>{cell("题跋")}</Col>
                  <Col span={6}>{cell("鉴藏印")}</Col>
                  <Col span={6}>{cell("装裱")}</Col>
                  <Col span={6}>{cell("递藏")}</Col>
                </Row>
              </Layout.Content>
            </Layout>
            <Layout.Footer
              style={{
                padding: "var(--space-xs) var(--space-lg)",
                borderTop: "var(--border-thin) solid var(--color-border)",
                fontSize: "var(--text-xs)",
                color: "var(--color-text-muted)",
              }}
            >
              画库 · 藏品编目示例
            </Layout.Footer>
          </Layout>
        </div>
      ),
      block: true,
    },
    {
      title: "上下结构（无侧栏）",
      description: "不渲染 Sider 时保持纵向骨架，Content 自动撑满剩余高度。",
      code: `<Layout>\n  <Layout.Header>页头</Layout.Header>\n  <Layout.Content>内容区</Layout.Content>\n  <Layout.Footer>页脚</Layout.Footer>\n</Layout>`,
      render: () => (
        <div style={{ ...frame, width: "100%" }}>
          <Layout style={{ minHeight: 200 }}>
            <Layout.Header
              style={{
                display: "flex",
                alignItems: "center",
                padding: "0 var(--space-lg)",
                minHeight: 52,
                borderBottom: "var(--border-thin) solid var(--color-border)",
              }}
            >
              <span style={{ fontFamily: "var(--font-heading)", fontSize: "var(--text-md)", fontWeight: "var(--weight-medium)", letterSpacing: "0.08em" }}>
                展讯
              </span>
            </Layout.Header>
            <Layout.Content style={{ padding: "var(--space-lg)", display: "grid", gap: "var(--space-sm)", alignContent: "start" }}>
              {cell("雪景寒林 · 即日起展出")}
              {cell("溪山行旅 · 下月移展")}
            </Layout.Content>
            <Layout.Footer
              style={{
                padding: "var(--space-xs) var(--space-lg)",
                borderTop: "var(--border-thin) solid var(--color-border)",
                fontSize: "var(--text-xs)",
                color: "var(--color-text-muted)",
              }}
            >
              展讯 · 排期示例
            </Layout.Footer>
          </Layout>
        </div>
      ),
      block: true,
    },
  ],
  api: [
    {
      section: "LayoutProps",
      rows: [
        { name: "hasSider", type: "boolean", description: "含侧栏时切换为横向骨架；缺省时自动检测直接子级中的 Sider" },
      ],
    },
    {
      section: "Layout 子组件",
      rows: [
        { name: "Layout.Header", type: "LayoutPartProps", description: "页头" },
        { name: "Layout.Sider", type: "SiderProps", description: "侧栏；width 定宽（px），默认由内容撑开" },
        { name: "Layout.Content", type: "LayoutPartProps", description: "内容区，自动撑满剩余高度" },
        { name: "Layout.Footer", type: "LayoutPartProps", description: "页脚，保持内容高度" },
      ],
    },
  ],
};

export const layoutDocs: Record<string, DocEntry> = { space, grid, layout };
