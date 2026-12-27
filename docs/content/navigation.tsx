import { Tabs, Breadcrumb, Pagination, Menu, Anchor } from "../../src/index";
import type { DocEntry } from "../types";

const tabItems = [
  { key: "shan", label: "山水", content: "以山为主体的绘画门类。" },
  { key: "hua", label: "花鸟", content: "以花卉禽鸟为主题的绘画门类。" },
  { key: "ren", label: "人物", disabled: true },
];

const menuAnchor: DocEntry = {
  id: "tabs",
  title: "Tabs",
  subtitle: "标签页",
  description: "roving tabindex 左右键漫游跳过禁用项；底线 scaleX 220ms；面板以 id 关联 + hidden 切换。",
  demos: [
    {
      title: "带内容面板",
      code: `<Tabs\n  items={[\n    { key: "shan", label: "山水", content: "以山为主体的绘画门类。" },\n    { key: "hua", label: "花鸟", content: "以花卉禽鸟为主题的绘画门类。" },\n    { key: "ren", label: "人物", disabled: true },\n  ]}\n/>`,
      render: () => <Tabs items={tabItems} />,
      block: true,
    },
    {
      title: "仅页签条",
      description: "不传 content 时只渲染页签条，配合受控 activeKey 自己接管面板。",
      code: `<Tabs items={[{ key: "shan", label: "山水" }, { key: "hua", label: "花鸟" }]} defaultActiveKey="shan" />`,
      render: () => <Tabs items={[{ key: "shan", label: "山水" }, { key: "hua", label: "花鸟" }]} defaultActiveKey="shan" />,
    },
  ],
  api: [
    {
      section: "TabsProps",
      rows: [
        { name: "items", type: "TabItem[]", required: true, description: "页签数据" },
        { name: "activeKey", type: "string", description: "受控当前页签 key" },
        { name: "defaultActiveKey", type: "string", description: "默认页签（非受控）" },
        { name: "onChange", type: "(key: string) => void", description: "页签切换回调" },
      ],
    },
    {
      section: "TabItem",
      rows: [
        { name: "key", type: "string", required: true, description: "唯一键" },
        { name: "label", type: "ReactNode", required: true, description: "页签文字" },
        { name: "disabled", type: "boolean", description: "禁用项，键盘漫游跳过" },
        { name: "content", type: "ReactNode", description: "页签对应面板；不传则只渲染页签条" },
      ],
    },
  ],
};

const breadcrumb: DocEntry = {
  id: "breadcrumb",
  title: "Breadcrumb",
  subtitle: "面包屑",
  description: "超过折叠阈值（默认 4 级）时中间层级折叠为「…」展开按钮；当前页 aria-current=page 且不可点。",
  demos: [
    {
      title: "基本用法",
      code: `<Breadcrumb items={[\n  { title: "藏画", onClick: () => {} },\n  { title: "宋", onClick: () => {} },\n  { title: "范宽", onClick: () => {} },\n  { title: "溪山行旅" },   // 最后一级：当前页\n]} />`,
      render: () => (
        <Breadcrumb
          items={[
            { title: "藏画", onClick: () => undefined },
            { title: "宋", onClick: () => undefined },
            { title: "范宽", onClick: () => undefined },
            { title: "溪山行旅" },
          ]}
        />
      ),
    },
    {
      title: "折叠",
      description: "超过 collapseAfter（默认 4）级时折叠中间层级。",
      code: `<Breadcrumb items={[/* 6 级 */]} collapseAfter={3} />`,
      render: () => (
        <Breadcrumb
          collapseAfter={3}
          items={[
            { title: "藏画", onClick: () => undefined },
            { title: "宋代", onClick: () => undefined },
            { title: "山水", onClick: () => undefined },
            { title: "范宽", onClick: () => undefined },
            { title: "北宋", onClick: () => undefined },
            { title: "溪山行旅" },
          ]}
        />
      ),
    },
  ],
  api: [
    {
      section: "BreadcrumbProps",
      rows: [
        { name: "items", type: "BreadcrumbItem[]", required: true, description: "层级数据，最后一项为当前页" },
        { name: "collapseAfter", type: "number", default: "4", description: "折叠阈值：超过该级数用「…」折叠中间层级" },
        { name: "expandLabel", type: "string", description: "「…」按钮的可访问名称" },
      ],
    },
    {
      section: "BreadcrumbItem",
      rows: [
        { name: "title", type: "ReactNode", required: true, description: "层级文字" },
        { name: "href", type: "string", description: "传 href 渲染为链接" },
        { name: "onClick", type: "(event) => void", description: "点击回调（渲染为按钮）" },
      ],
    },
  ],
};

const pagination: DocEntry = {
  id: "pagination",
  title: "Pagination",
  subtitle: "分页",
  description:
    "总数 / 页码 / 每页条数 / 跳转四段式，16px 竖线分隔；>7 页折叠为 首末 + 当前 ±2；省略号可点（前后快翻 5 页，hover 显示 « / »）。",
  demos: [
    {
      title: "四段式",
      code: `<Pagination total={86} defaultPageSize={10} showJump />`,
      render: () => <Pagination total={86} defaultPageSize={10} showJump />,
      block: true,
    },
    {
      title: "折叠与可点省略号",
      description: "超过 7 页折叠；点击「…」向前 / 向后快翻 5 页（hover 显示 « / »），步长可用 ellipsisStep 调整。",
      code: `<Pagination total={500} defaultCurrent={9} defaultPageSize={10} />`,
      render: () => <Pagination total={500} defaultCurrent={9} defaultPageSize={10} />,
      block: true,
    },
    {
      title: "自定义总数文案",
      description: "showTotal 接收 (total, range)，range 为当前页条目区间。",
      code: `<Pagination total={86} showTotal={(total, range) => \`第 \${range[0]}-\${range[1]} 条 / 共 \${total} 条\`} />`,
      render: () => (
        <Pagination
          total={86}
          showTotal={(t, range) => `第 ${range[0]}-${range[1]} 条 / 共 ${t} 条`}
        />
      ),
      block: true,
    },
    {
      title: "自定义每页条数选项",
      code: `<Pagination total={86} pageSizeOptions={[10, 20, 50]} />`,
      render: () => <Pagination total={86} pageSizeOptions={[10, 20, 50]} />,
      block: true,
    },
    {
      title: "单页隐藏",
      description: "hideOnSinglePage：只有一页时整个分页不渲染（下方 total=8，无分页）。",
      code: `<Pagination total={8} hideOnSinglePage />`,
      render: () => <Pagination total={8} hideOnSinglePage />,
      block: true,
    },
  ],
  api: [
    {
      section: "PaginationProps",
      rows: [
        { name: "total", type: "number", required: true, description: "总条数" },
        { name: "current / defaultCurrent", type: "number", description: "受控 / 非受控当前页（从 1 起）" },
        { name: "pageSize / defaultPageSize", type: "number", description: "受控 / 非受控每页条数" },
        { name: "pageSizeOptions", type: "number[]", description: "每页条数选项" },
        { name: "onChange", type: "(page, pageSize) => void", description: "页码或每页条数变化时回调；每页条数变化回第 1 页" },
        { name: "foldAfter", type: "number", default: "7", description: "页码折叠阈值：>7 页折叠为 首末 + 当前 ±2" },
        { name: "showJump", type: "boolean", default: "true", description: "是否显示跳转输入（48px 等宽，回车跳页）" },
        { name: "jumpLabel", type: "string", description: "跳转输入的可访问名称" },
        { name: "showTotal", type: "(total, range) => ReactNode", description: "自定义总数文案；range 为当前页条目区间 [起, 止]" },
        { name: "hideOnSinglePage", type: "boolean", default: "false", description: "只有一页时隐藏整个分页" },
        { name: "ellipsisStep", type: "number", default: "5", description: "点击省略号向前 / 向后翻的页数；0 表示省略号不可点" },
      ],
    },
  ],
};

const menu: DocEntry = {
  id: "menu",
  title: "Menu",
  subtitle: "菜单",
  description: "就地渲染的导航菜单（参照 antd）：vertical 弹出子级、horizontal 顶栏下弹、inline 侧边行内展开；分组、分隔线、图标、danger；选中信号 vertical/inline 为左侧 2px action 线，horizontal 为底部 2px action 线。",
  demos: [
    {
      title: "垂直导航（默认）",
      description: "220 宽面板；子级点击向右弹出。",
      code: `<Menu\n  defaultSelectedKey="shan"\n  items={[\n    { type: "group", key: "g1", label: "画类", children: [\n      { key: "shan", label: "山水" },\n      { key: "hua", label: "花鸟" },\n      { key: "album", label: "册页", children: [\n        { key: "album-a", label: "十二开" },\n        { key: "album-b", label: "十六开" },\n      ]},\n    ]},\n    { type: "divider" },\n    { key: "ren", label: "人物" },\n    { key: "del", label: "删除草稿", danger: true },\n  ]}\n/>`,
      render: () => (
        <Menu
          defaultSelectedKey="shan"
          items={[
            {
              type: "group",
              key: "g1",
              label: "画类",
              children: [
                { key: "shan", label: "山水" },
                { key: "hua", label: "花鸟" },
                {
                  key: "album",
                  label: "册页",
                  children: [
                    { key: "album-a", label: "十二开" },
                    { key: "album-b", label: "十六开" },
                  ],
                },
              ],
            },
            { type: "divider", key: "d1" },
            { key: "ren", label: "人物" },
            { key: "del", label: "删除草稿", danger: true },
          ]}
        />
      ),
    },
    {
      title: "顶部导航",
      description: "horizontal 模式横排，选中项底部 2px action 线；子级向下弹出。",
      code: `<Menu mode="horizontal" defaultSelectedKey="shan" items={[…]} />`,
      render: () => (
        <Menu
          mode="horizontal"
          defaultSelectedKey="shan"
          items={[
            { key: "shan", label: "山水" },
            { key: "hua", label: "花鸟" },
            {
              key: "album",
              label: "册页",
              children: [
                { key: "album-a", label: "十二开" },
                { key: "album-b", label: "十六开" },
              ],
            },
            { type: "divider", key: "d1" },
            { key: "ren", label: "人物" },
          ]}
        />
      ),
      block: true,
    },
    {
      title: "侧边导航",
      description: "inline 模式占满容器，子级点击行内展开、按层级缩进。",
      code: `<Menu mode="inline" defaultSelectedKey="shan" items={[…]} />`,
      render: () => (
        <div style={{ width: 240 }}>
          <Menu
            mode="inline"
            defaultSelectedKey="shan"
            items={[
              {
                type: "group",
                key: "g1",
                label: "画类",
                children: [
                  { key: "shan", label: "山水", icon: null },
                  { key: "hua", label: "花鸟" },
                  {
                    key: "album",
                    label: "册页",
                    children: [
                      { key: "album-a", label: "十二开" },
                      { key: "album-b", label: "十六开" },
                    ],
                  },
                ],
              },
              { key: "ren", label: "人物" },
              { key: "settings", label: "装裱设置" },
            ]}
          />
        </div>
      ),
      block: true,
    },
  ],
  api: [
    {
      section: "MenuProps",
      rows: [
        { name: "items", type: "MenuEntry[]", required: true, description: "菜单数据（项 / 分组 / 分隔线）" },
        { name: "mode", type: '"vertical" | "horizontal" | "inline"', default: '"vertical"', description: "vertical 弹出子级 / horizontal 顶栏下弹 / inline 行内展开" },
        { name: "selectedKey / defaultSelectedKey", type: "string", description: "受控 / 非受控选中项" },
        { name: "onSelectedChange", type: "(key: string) => void", description: "选中项变化回调" },
        { name: "onSelect", type: "(key: string) => void", description: "选中某项时回调（叶子项）" },
        { name: "compact", type: "boolean", default: "false", description: "紧凑模式：项高 32（默认 40）" },
      ],
    },
    {
      section: "MenuItemType / MenuGroup / MenuDivider",
      rows: [
        { name: "key", type: "string", required: true, description: "唯一键（divider 可省略）" },
        { name: "label", type: "ReactNode", required: true, description: "菜单项文字 / 分组标题" },
        { name: "icon", type: "ReactNode", description: "前置 16px 线描图标" },
        { name: "danger", type: "boolean", description: "危险项" },
        { name: "disabled", type: "boolean", description: "禁用项" },
        { name: "children（MenuItemType）", type: "MenuItemType[]", description: "子级菜单：vertical/horizontal 弹出、inline 行内展开（弹出 ≤1 层，更深层级行内展开）" },
        { name: "type: \"group\"（MenuGroup）", type: '"group"', description: "分组：muted 组标题 + children" },
        { name: "type: \"divider\"（MenuDivider）", type: '"divider"', description: "分隔线" },
      ],
    },
  ],
};

const anchor: DocEntry = {
  id: "anchor",
  title: "Anchor",
  subtitle: "锚点",
  description: "侧边目录两级结构；滚动联动高亮取偏移线以上最后区块；点击平滑滚动（尊重 reduced-motion）。",
  demos: [
    {
      title: "滚动联动",
      description: "右侧三个区块滚动时高亮跟随；条目支持二级。",
      code: `<Anchor ariaLabel="画卷目录" items={[\n  { key: "a", title: "题跋", href: "#doc-anchor-a", children: [\n    { key: "a-1", title: "子目", href: "#doc-anchor-a" },\n  ]},\n  { key: "b", title: "鉴藏", href: "#doc-anchor-b" },\n]} />`,
      render: () => (
        <div style={{ display: "flex", gap: "var(--space-lg)", width: "100%" }}>
          <Anchor
            ariaLabel="画卷目录"
            items={[
              { key: "a", title: "题跋", href: "#doc-anchor-a" },
              { key: "b", title: "鉴藏", href: "#doc-anchor-b" },
              { key: "c", title: "著录", href: "#doc-anchor-c" },
            ]}
          />
          <div style={{ flex: 1, display: "grid", gap: "var(--space-md)" }}>
            <div id="doc-anchor-a" style={{ padding: "var(--space-md)", border: "var(--border-thin) solid var(--color-border)", minHeight: 96 }}>题跋：行书十二行</div>
            <div id="doc-anchor-b" style={{ padding: "var(--space-md)", border: "var(--border-thin) solid var(--color-border)", minHeight: 96 }}>鉴藏：项元汴诸印</div>
            <div id="doc-anchor-c" style={{ padding: "var(--space-md)", border: "var(--border-thin) solid var(--color-border)", minHeight: 96 }}>著录：《石渠宝笈》</div>
          </div>
        </div>
      ),
      block: true,
    },
  ],
  api: [
    {
      section: "AnchorProps",
      rows: [
        { name: "items", type: "AnchorItem[]", required: true, description: "目录数据（两级）" },
        { name: "ariaLabel", type: "string", description: "无障碍名称" },
        { name: "onChange", type: "(key: string) => void", description: "联动高亮变化时回调（滚动监听与点击都会触发）" },
      ],
    },
    {
      section: "AnchorItem",
      rows: [
        { name: "key", type: "string", required: true, description: "唯一标识，同时作为联动高亮的回调值" },
        { name: "title", type: "string", required: true, description: "条目文字" },
        { name: "href", type: "string", required: true, description: "目标区块选择器或「#id」；元素需存在于文档中" },
        { name: "children", type: "AnchorItem[]", description: "二级条目（层级 ≤ 2）" },
      ],
    },
  ],
};

export const navigationDocs: Record<string, DocEntry> = {
  tabs: menuAnchor,
  breadcrumb,
  pagination,
  menu,
  anchor,
};
