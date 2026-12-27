import {
  Button, Icon, Spinner, Link, Input, Textarea,
  CheckGroup, Checkbox, Radio, Switch, Tag, Divider,
  Title, Text, Paragraph, Code, Mark, CopyButton, Kbd,
} from "../../src/index";
import type { DocEntry } from "../types";

/* ---------- Icon ---------- */
const iconDemo = (): React.ReactNode => (
  <div className="doc-demo-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(96px, 1fr))", gap: "var(--space-md)" }}>
    {(
      [
        "down", "up", "left", "right", "close", "check", "search", "info", "warning", "error",
        "success", "question", "plus", "minus", "arrow-up", "arrow-left", "arrow-right", "swap",
        "more", "calendar", "clock", "upload", "copy", "edit", "eye", "eye-closed", "refresh",
        "menu", "sort", "caret-up", "caret-down", "file", "image", "trash", "filter", "play",
        "pause", "expand", "collapse", "vertical-align-top", "setting",
      ] as const
    ).map((name) => (
      <div key={name} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "var(--space-xs)", fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>
        <Icon name={name} />
        <span>{name}</span>
      </div>
    ))}
  </div>
);

const icon: DocEntry = {
  id: "icon",
  title: "Icon",
  subtitle: "图标",
  description: "42 个 24 网格、1px 线描图标，配合宋代美学的克制取值。",
  demos: [
    { title: "全部图标", code: `<Icon name="check" />`, render: iconDemo, block: true },
    {
      title: "尺寸与语义",
      description: "size 分 sm 16 / md 20（默认）/ lg 24；默认 aria-hidden 装饰，带 aria-label 时成为 role=img。",
      code: `<Icon name="search" size="sm" />\n<Icon name="search" />\n<Icon name="search" size="lg" />\n<Icon name="info" aria-label="提示" />`,
      render: () => (
        <>
          <Icon name="search" size="sm" />
          <Icon name="search" />
          <Icon name="search" size="lg" />
          <Icon name="info" aria-label="提示" />
        </>
      ),
    },
  ],
  api: [
    {
      section: "IconProps",
      rows: [
        { name: "name", type: "IconName", required: true, description: "图标名，共 42 个（见上方演示）" },
        { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "sm 16 / md 20 / lg 24" },
        { name: "aria-label", type: "string", description: "提供后组件成为 role=img 并朗读；默认 aria-hidden，仅作装饰" },
      ],
    },
  ],
};

/* ---------- Button ---------- */
const button: DocEntry = {
  id: "button",
  title: "Button",
  subtitle: "按钮",
  description: "主 / 次 / 文字 / 危险四种变体，三档尺寸，支持加载态与图标。",
  demos: [
    {
      title: "按钮类型",
      code: `<Button variant="primary">保存</Button>\n<Button>取消</Button>\n<Button variant="ghost">文字按钮</Button>\n<Button variant="danger">删除</Button>\n<Button dashed>添加一项</Button>`,
      render: () => (
        <>
          <Button variant="primary">保存</Button>
          <Button>取消</Button>
          <Button variant="ghost">文字按钮</Button>
          <Button variant="danger">删除</Button>
          <Button dashed>添加一项</Button>
        </>
      ),
    },
    {
      title: "尺寸与状态",
      description: "sm 32 / md 40 / lg 48；加载态保留原宽并设置 aria-busy；disabled 不响应点击。",
      code: `<Button size="sm">小</Button>\n<Button size="md">中</Button>\n<Button size="lg">大</Button>\n<Button loading>提交中</Button>\n<Button variant="primary" disabled>已禁用</Button>\n<Button aria-label="搜索" icon={<Icon name="search" size="sm" />} />`,
      render: () => (
        <>
          <Button size="sm">小</Button>
          <Button size="md">中</Button>
          <Button size="lg">大</Button>
          <Button loading>提交中</Button>
          <Button variant="primary" disabled>已禁用</Button>
          <Button aria-label="搜索" icon={<Icon name="search" size="sm" />} />
        </>
      ),
    },
  ],
  api: [
    {
      section: "ButtonProps（继承按钮原生属性）",
      rows: [
        { name: "variant", type: '"primary" | "secondary" | "ghost" | "danger"', default: '"secondary"', description: "主 / 次 / 文字 / 危险" },
        { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "sm 32 / md 40 / lg 48" },
        { name: "type", type: '"button" | "submit" | "reset"', default: '"button"', description: "默认 button，避免在表单里误触发提交" },
        { name: "dashed", type: "boolean", default: "false", description: "虚线边框，用于「添加」类轻操作" },
        { name: "block", type: "boolean", default: "false", description: "整行按钮，仅用于表单提交与空状态引导" },
        { name: "loading", type: "boolean", default: "false", description: "加载态：保留原宽、aria-busy、不响应点击" },
        { name: "loadingLabel", type: "string", description: "加载态提供给屏幕阅读器的文案" },
        { name: "icon", type: "ReactNode", description: "前置图标" },
        { name: "iconAfter", type: "ReactNode", description: "后置图标" },
        { name: "disabled", type: "boolean", description: "禁用（原生属性）" },
        { name: "onClick", type: "(event) => void", description: "点击回调（原生属性）" },
      ],
    },
  ],
};

/* ---------- Link ---------- */
const link: DocEntry = {
  id: "link",
  title: "Link",
  subtitle: "链接",
  description: "正文内下划线形态与独立链接两种形态；外部链接自动补全安全属性。",
  demos: [
    {
      title: "两种形态",
      code: `<span>正文里的<Link href="#/components/link">使用指南</Link>，以及</span>\n<Link href="#/components/link" standalone>独立链接（1px 底线 + 行尾箭头）</Link>\n<Link href="https://example.com" external>外部链接</Link>`,
      render: () => (
        <>
          <span>正文里的<Link href="#/components/link">使用指南</Link>，以及</span>
          <Link href="#/components/link" standalone>独立链接</Link>
          <Link href="https://example.com" external>外部链接</Link>
        </>
      ),
    },
  ],
  api: [
    {
      section: "LinkProps（继承锚点原生属性）",
      rows: [
        { name: "standalone", type: "boolean", default: "false", description: "独立链接：1px 底线 + 行尾箭头；默认为正文内下划线形态" },
        { name: "external", type: "boolean", default: "false", description: "外部链接：自动补 target=_blank 与 rel=noopener noreferrer" },
        { name: "href", type: "string", required: true, description: "链接目标（原生属性）" },
      ],
    },
  ],
};

/* ---------- Spinner ---------- */
const spinner: DocEntry = {
  id: "spinner",
  title: "Spinner",
  subtitle: "加载指示",
  description: "轻量加载指示器；提供 label 后成为 role=status 并播报。",
  demos: [
    {
      title: "尺寸",
      description: "sm 16 用于按钮内，md 32 用于独立加载。",
      code: `<Spinner size="sm" />\n<Spinner label="正在加载" />`,
      render: () => (
        <>
          <Spinner size="sm" />
          <Spinner label="正在加载" />
        </>
      ),
    },
  ],
  api: [
    {
      section: "SpinnerProps",
      rows: [
        { name: "size", type: '"sm" | "md"', default: '"md"', description: "sm 16（按钮内）/ md 32（独立）" },
        { name: "label", type: "string", description: "提供后成为 role=status 并播报该文案；不提供时对辅助技术隐藏" },
      ],
    },
  ],
};

/* ---------- Input ---------- */
const input: DocEntry = {
  id: "input",
  title: "Input",
  subtitle: "输入框",
  description: "下划线（表单）与方框（工具条）两种形态，标签、帮助文字、错误态与计数一体化。",
  demos: [
    {
      title: "表单场景",
      code: `<Input label="姓名" placeholder="请输入姓名" helperText="4 到 20 个字符" />\n<Input label="邮箱" error="请输入有效的邮箱地址" defaultValue="a@b" />\n<Input label="简介" showCount maxLength={10} placeholder="最多 10 字" />`,
      render: () => (
        <div className="doc-demo-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "var(--space-md)", width: "100%" }}>
          <Input label="姓名" placeholder="请输入姓名" helperText="4 到 20 个字符" />
          <Input label="邮箱" error="请输入有效的邮箱地址" defaultValue="a@b" />
          <Input label="简介" showCount maxLength={10} placeholder="最多 10 字" />
        </div>
      ),
      block: true,
    },
    {
      title: "前缀与后缀",
      description: "prefix 前置图标、suffix 后置内容，两种形态均可用；图标尺寸随控件三档缩放。",
      code: `<Input placeholder="搜索画作" prefix={<Icon name="search" size="sm" />} />\n<Input variant="contained" placeholder="方框形态" prefix={<Icon name="search" size="sm" />} />`,
      render: () => (
        <div style={{ display: "grid", gap: "var(--space-md)", width: "100%" }}>
          <Input placeholder="搜索画作" prefix={<Icon name="search" size="sm" />} />
          <Input variant="contained" placeholder="方框形态" prefix={<Icon name="search" size="sm" />} />
        </div>
      ),
    },
  ],
  api: [
    {
      section: "InputProps（继承输入框原生属性）",
      rows: [
        { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "控件高度三档" },
        { name: "variant", type: '"underline" | "contained"', default: '"underline"', description: "下划线（表单）/ 方框（工具条）" },
        { name: "label", type: "ReactNode", description: "标签在上，与输入框 label[for] 关联" },
        { name: "required", type: "boolean", default: "false", description: "必填：标签前置 danger 星号" },
        { name: "error", type: "ReactNode", description: "有值即错误态：danger 边 + 12px 文案，aria-describedby 指向文案" },
        { name: "helperText", type: "ReactNode", description: "帮助文字" },
        { name: "showCount", type: "boolean", default: "false", description: "显示计数「已输入 / maxLength」，超限转 danger" },
        { name: "prefix", type: "ReactNode", description: "前置 16/20/24px 线描图标" },
        { name: "suffix", type: "ReactNode", description: "后置内容" },
        { name: "disabled", type: "boolean", description: "禁用（原生属性）" },
      ],
    },
  ],
};

/* ---------- Textarea ---------- */
const textarea: DocEntry = {
  id: "textarea",
  title: "Textarea",
  subtitle: "文本域",
  description: "多行输入，标签 / 错误 / 计数与 Input 同一套约定。",
  demos: [
    {
      title: "基本用法",
      code: `<Textarea label="留言" showCount maxLength={60} placeholder="说点什么…" />`,
      render: () => <Textarea label="留言" showCount maxLength={60} placeholder="说点什么…" />,
    },
  ],
  api: [
    {
      section: "TextareaProps（继承文本域原生属性）",
      rows: [
        { name: "label", type: "ReactNode", description: "标签在上，与输入框 label[for] 关联" },
        { name: "required", type: "boolean", default: "false", description: "必填：标签前置 danger 星号" },
        { name: "error", type: "ReactNode", description: "有值即错误态：danger 边 + 12px 文案" },
        { name: "helperText", type: "ReactNode", description: "帮助文字" },
        { name: "showCount", type: "boolean", default: "false", description: "显示计数，超限转 danger 并进入错误态" },
      ],
    },
  ],
};

/* ---------- Check ---------- */
const check: DocEntry = {
  id: "check",
  title: "Check",
  subtitle: "选择（Checkbox / Radio）",
  description: "Checkbox 与 Radio 用 CheckGroup 组织，组提供可访问名称与排布方向。",
  demos: [
    {
      title: "Checkbox 组",
      description: "indeterminate 半选通过原生属性暴露给辅助技术（读作 mixed）。",
      code: `<CheckGroup label="兴趣爱好">\n  <Checkbox defaultChecked>书法</Checkbox>\n  <Checkbox indeterminate>绘画</Checkbox>\n  <Checkbox>篆刻</Checkbox>\n  <Checkbox disabled>已停用</Checkbox>\n</CheckGroup>`,
      render: () => (
        <CheckGroup label="兴趣爱好">
          <Checkbox defaultChecked>书法</Checkbox>
          <Checkbox indeterminate>绘画</Checkbox>
          <Checkbox>篆刻</Checkbox>
          <Checkbox disabled>已停用</Checkbox>
        </CheckGroup>
      ),
    },
    {
      title: "Radio 组",
      code: `<CheckGroup label="装裱形式">\n  <Radio name="mount" defaultChecked>立轴</Radio>\n  <Radio name="mount">手卷</Radio>\n  <Radio name="mount" disabled>册页</Radio>\n</CheckGroup>`,
      render: () => (
        <CheckGroup label="装裱形式">
          <Radio name="mount" defaultChecked>立轴</Radio>
          <Radio name="mount">手卷</Radio>
          <Radio name="mount" disabled>册页</Radio>
        </CheckGroup>
      ),
    },
  ],
  api: [
    {
      section: "CheckGroupProps",
      rows: [
        { name: "label", type: "ReactNode", description: "组的可访问名称" },
        { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "横排（间距 20）或竖排" },
        { name: "children", type: "ReactNode", required: true, description: "Checkbox / Radio 列表" },
      ],
    },
    {
      section: "CheckboxProps（继承输入原生属性）",
      rows: [
        { name: "children", type: "ReactNode", description: "作为可见标签的文字；不提供时必须给 aria-label" },
        { name: "indeterminate", type: "boolean", default: "false", description: "半选：只对 checkbox 有意义（读作 mixed）" },
        { name: "disabled", type: "boolean", description: "禁用" },
        { name: "checked / defaultChecked / onChange", type: "原生属性", description: "受控与非受控" },
      ],
    },
    {
      section: "RadioProps",
      rows: [
        { name: "—", type: "CheckboxProps 去掉 indeterminate", description: "其余属性与 Checkbox 一致；同组用 name 归一" },
      ],
    },
  ],
};

/* ---------- Switch ---------- */
const switchDoc: DocEntry = {
  id: "switch",
  title: "Switch",
  subtitle: "开关",
  description: "开 / 关二态开关；规范要求必须有可见标签；轨道内文字宽度自适应较长一侧。",
  demos: [
    {
      title: "基本用法",
      code: `<Switch defaultChecked>邮件通知</Switch>\n<Switch disabled>已停用</Switch>`,
      render: () => (
        <>
          <Switch defaultChecked>邮件通知</Switch>
          <Switch disabled>已停用</Switch>
        </>
      ),
    },
    {
      title: "轨道内文字",
      description: "onText / offText 渲染进轨道；轨道宽度自动适应较长一侧文字，长短文案都能放下。",
      code: `<Switch defaultChecked onText="开" offText="关">邮件通知</Switch>\n<Switch onText="开启通知" offText="关闭通知">消息推送</Switch>`,
      render: () => (
        <>
          <Switch defaultChecked onText="开" offText="关">
            邮件通知
          </Switch>
          <Switch onText="开启通知" offText="关闭通知">
            消息推送
          </Switch>
        </>
      ),
    },
  ],
  api: [
    {
      section: "SwitchProps",
      rows: [
        { name: "children", type: "ReactNode", required: true, description: "可见的标签文字（规范要求开关必须有可见标签）" },
        { name: "onText", type: "string", description: "轨道内「开」的文字；轨道宽度自适应较长一侧文字" },
        { name: "offText", type: "string", description: "轨道内「关」的文字；与 onText 成对使用" },
        { name: "checked / defaultChecked / onChange", type: "原生属性", description: "受控与非受控" },
        { name: "disabled", type: "boolean", description: "禁用" },
      ],
    },
  ],
};

/* ---------- Tag ---------- */
const tag: DocEntry = {
  id: "tag",
  title: "Tag",
  subtitle: "标签",
  description: "描边 / 弱化 / 实心三种变体，支持计数、关闭与可勾选筛选。",
  demos: [
    {
      title: "变体与交互",
      description: "同屏最多使用两种变体；计数为 0 时整个标签不渲染。",
      code: `<Tag>山水</Tag>\n<Tag variant="soft">人物</Tag>\n<Tag variant="solid">精选</Tag>\n<Tag closable onClose={() => {}}>花鸟</Tag>\n<Tag selectable defaultPressed count={12}>水墨</Tag>`,
      render: () => (
        <>
          <Tag>山水</Tag>
          <Tag variant="soft">人物</Tag>
          <Tag variant="solid">精选</Tag>
          <Tag closable onClose={() => undefined}>花鸟</Tag>
          <Tag selectable defaultPressed count={12}>水墨</Tag>
        </>
      ),
    },
  ],
  api: [
    {
      section: "TagProps",
      rows: [
        { name: "variant", type: '"outline" | "soft" | "solid"', default: '"outline"', description: "描边（默认）/ 弱化 / 实心（仅状态强调）；同屏最多两种" },
        { name: "count", type: "number", description: "带总数：名称后接等宽数字；计数为 0 时整个标签不渲染" },
        { name: "closable", type: "boolean", default: "false", description: "可关闭：渲染带 aria-label 的关闭按钮" },
        { name: "onClose", type: "(event) => void", description: "关闭回调（组件库不移除标签，由业务决定）" },
        { name: "closeLabel", type: "string", description: "关闭按钮的可访问名称，默认「移除 <标签文字>」" },
        { name: "selectable", type: "boolean", default: "false", description: "可勾选：用于筛选多选，渲染为 aria-pressed 的按钮" },
        { name: "pressed", type: "boolean", description: "勾选状态（受控）" },
        { name: "defaultPressed", type: "boolean", description: "勾选初始状态（非受控）" },
        { name: "onPressedChange", type: "(pressed, event) => void", description: "勾选变化回调" },
        { name: "disabled", type: "boolean", description: "禁用" },
      ],
    },
  ],
};

/* ---------- Divider ---------- */
const divider: DocEntry = {
  id: "divider",
  title: "Divider",
  subtitle: "分割线",
  description: "水平 / 竖直、实线 / 虚线，可在中线上放一段说明文字。",
  demos: [
    {
      title: "基本用法",
      code: `<Divider>或以下方式</Divider>\n<Divider dashed />\n<div style={{ display: "flex", alignItems: "center", gap: 12 }}>\n  <span>左</span>\n  <Divider orientation="vertical" />\n  <span>右</span>\n</div>`,
      render: () => (
        <div style={{ width: "100%" }}>
          <Divider>或以下方式</Divider>
          <Divider dashed />
          <div style={{ display: "flex", alignItems: "center", gap: 12, height: 24 }}>
            <span>左</span>
            <Divider orientation="vertical" />
            <span>右</span>
          </div>
        </div>
      ),
    },
  ],
  api: [
    {
      section: "DividerProps",
      rows: [
        { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "水平（默认）或竖直；竖直随容器拉伸" },
        { name: "dashed", type: "boolean", default: "false", description: "虚线，仅用于次要分节" },
        { name: "children", type: "ReactNode", description: "分隔线上的文字，12px" },
      ],
    },
  ],
};

/* ---------- Typography ---------- */
const typography: DocEntry = {
  id: "typography",
  title: "Typography",
  subtitle: "排版",
  description: "Title / Text / Paragraph / Code / Mark / CopyButton 六个导出：宋体标题、六档字号、语义色、行内代码与复制按钮。",
  demos: [
    {
      title: "标题与正文",
      code: `<Title level={2}>溪山行旅图</Title>\n<Text size="sm">范宽，北宋。</Text> <Mark>绢本水墨</Mark>\n<Paragraph ellipsis copyable={{ text: "溪山行旅图 · 范宽" }}>\n  大山堂堂、主峰突兀的北宋全景构图。\n</Paragraph>`,
      render: () => (
        <div style={{ width: "100%" }}>
          <Title level={2}>溪山行旅图</Title>
          <Text size="sm">范宽，北宋。</Text> <Mark>绢本水墨</Mark>
          <Paragraph ellipsis copyable={{ text: "溪山行旅图 · 范宽" }}>
            大山堂堂、主峰突兀的北宋全景构图，山头作密林点缀，雨点皴法。
          </Paragraph>
        </div>
      ),
    },
    {
      title: "行内元素",
      code: `<Code>font-family: song</Code>\n<Kbd>⌘</Kbd> <Kbd>C</Kbd>\n<CopyButton text="溪山行旅图" />`,
      render: () => (
        <>
          <Code>font-family: song</Code>
          <Kbd>⌘</Kbd> <Kbd>C</Kbd>
          <CopyButton text="溪山行旅图" />
        </>
      ),
    },
    {
      title: "语义色与文字修饰",
      code: `<Text type="success">正常</Text>\n<Text type="warning">待修复</Text>\n<Text type="danger">已下架</Text>\n<Text type="muted">辅助说明</Text>\n<Text strong>加粗</Text>\n<Text delete>删除线</Text>`,
      render: () => (
        <>
          <Text type="success">正常</Text>
          <Text type="warning">待修复</Text>
          <Text type="danger">已下架</Text>
          <Text type="muted">辅助说明</Text>
          <Text strong>加粗</Text>
          <Text delete>删除线</Text>
        </>
      ),
    },
  ],
  api: [
    {
      section: "TitleProps",
      rows: [
        { name: "level", type: "1 | 2 | 3 | 4", default: "—", description: "1–4 级标题，字号随级递减" },
        { name: "ellipsis", type: "boolean", default: "false", description: "单行截断省略号" },
      ],
    },
    {
      section: "TextProps",
      rows: [
        { name: "size", type: '"xs" | "sm" | "md"', default: '"md"', description: "xs 12 / sm 14 / md 16" },
        { name: "type", type: '"default" | "muted" | "warning" | "danger" | "success"', default: '"default"', description: "语义色：与文字说明并用，不单独承载状态" },
        { name: "strong / underline / delete / mark / code", type: "boolean", default: "false", description: "文字修饰；mark 为 action 色 + 1px 底线" },
        { name: "ellipsis", type: "boolean", default: "false", description: "单行截断省略号" },
        { name: "copyable", type: "boolean | { text?: string }", default: "false", description: "显示复制按钮；可传 { text } 指定被复制内容" },
      ],
    },
    {
      section: "ParagraphProps",
      rows: [
        { name: "size", type: '"xs" | "sm" | "md"', default: '"sm"', description: "段落默认 sm（正文 14）" },
        { name: "ellipsis", type: "boolean", default: "false", description: "单行截断（段落默认换行不截断）" },
        { name: "copyable", type: "boolean | { text?: string }", description: "显示复制按钮" },
      ],
    },
    {
      section: "Code / Mark / CopyButton",
      rows: [
        { name: "Code / Mark", type: "{ children, className? }", description: "行内代码与标记文字" },
        { name: "CopyButton", type: "{ text: string }", description: "独立复制按钮：写剪贴板 + 2 秒「已复制」反馈" },
      ],
    },
  ],
};

export const basicDocs: Record<string, DocEntry> = {
  icon,
  button,
  link,
  spinner,
  input,
  textarea,
  check,
  switch: switchDoc,
  tag,
  divider,
  typography,
};
