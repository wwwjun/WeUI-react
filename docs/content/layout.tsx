import { Space, Row, Col, Layout, Text } from "../../src/index";
import type { DocEntry } from "../types";

const cell = (label: string) => (
  <div style={{ background: "var(--color-surface-muted)", padding: "var(--space-sm)", textAlign: "center", fontSize: "var(--text-sm)" }}>{label}</div>
);

const space: DocEntry = {
  id: "space",
  title: "Space",
  subtitle: "间距",
  description: "以间距阶梯统一排布相邻元素；包装层 display: contents，可参与父级 flex gap。",
  demos: [
    {
      title: "方向 / 换行 / 分隔",
      code: `<Space size="md" split="·">\n  <Text size="sm">竖排</Text>\n  <Text size="sm">横排</Text>\n  <Text size="sm">带分隔</Text>\n</Space>`,
      render: () => (
        <>
          <Space size="md" split="·">
            <Text size="sm">竖排</Text>
            <Text size="sm">横排</Text>
            <Text size="sm">带分隔</Text>
          </Space>
          <Space direction="vertical" size="sm">
            <Text size="sm">第一行</Text>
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
        { name: "size", type: '"2xs" | "xs" | "sm" | "md" | "lg" | "xl"', default: '"sm"', description: "间距阶梯（space token）" },
        { name: "direction", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "排列方向" },
        { name: "wrap", type: "boolean", default: "false", description: "允许换行（仅水平方向有意义）" },
        { name: "split", type: "ReactNode", description: "相邻子项之间插入的分隔内容" },
      ],
    },
  ],
};

const grid: DocEntry = {
  id: "grid",
  title: "Grid",
  subtitle: "栅格（Row / Col）",
  description: "12 列栅格，gutter 阶梯 xs–xl 控制列间距。",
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
  ],
  api: [
    {
      section: "RowProps",
      rows: [
        { name: "gutter", type: '"xs" | "sm" | "md" | "lg" | "xl"', default: '"md"', description: "列间距阶梯" },
      ],
    },
    {
      section: "ColProps",
      rows: [
        { name: "span", type: "1–12", default: "12", description: "占列数，默认整行" },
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
      title: "经典骨架",
      code: `<Layout>\n  <Layout.Header>画库</Layout.Header>\n  <Layout>\n    <Layout.Sider>筛选</Layout.Sider>\n    <Layout.Content>内容</Layout.Content>\n  </Layout>\n</Layout>`,
      render: () => (
        <div style={{ width: "100%", border: "var(--border-thin) solid var(--color-border)", minHeight: 160 }}>
          <Layout>
            <Layout.Header>画库</Layout.Header>
            <Layout>
              <Layout.Sider>筛选</Layout.Sider>
              <Layout.Content>内容</Layout.Content>
            </Layout>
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
        { name: "Layout.Sider", type: "LayoutPartProps", description: "侧栏" },
        { name: "Layout.Content", type: "LayoutPartProps", description: "内容区" },
        { name: "Layout.Footer", type: "LayoutPartProps", description: "页脚" },
      ],
    },
  ],
};

export const layoutDocs: Record<string, DocEntry> = { space, grid, layout };
