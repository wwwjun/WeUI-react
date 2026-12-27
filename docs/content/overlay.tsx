import { useRef, useState } from "react";
import {
  Dropdown, Tooltip, Popover, Popconfirm, Select, Modal, Drawer,
  Toast, Notification, Button, Paragraph, Icon,
} from "../../src/index";
import type { DocEntry } from "../types";

const options = [
  { value: "shan", label: "山水画" },
  { value: "hua", label: "花鸟册" },
  { value: "ren", label: "人物卷" },
  { value: "mo", label: "墨竹" },
];

const dropdown: DocEntry = {
  id: "dropdown",
  title: "Dropdown",
  subtitle: "下拉菜单",
  description: "点击触发器展开的锚点菜单：role=menu + 上下键漫游；危险项 1px 线隔离；elevation-lg 投影。",
  demos: [
    {
      title: "基本用法",
      code: `<Dropdown\n  arrow\n  trigger={<Button>更多操作</Button>}\n  items={[\n    { key: "share", label: "分享" },\n    { key: "rename", label: "重命名" },\n    { key: "del", label: "删除", danger: true },\n  ]}\n/>`,
      render: () => (
        <Dropdown
          arrow
          trigger={<Button>更多操作</Button>}
          items={[
            { key: "share", label: "分享" },
            { key: "rename", label: "重命名" },
            { key: "del", label: "删除", danger: true },
          ]}
        />
      ),
    },
    {
      title: "带图标菜单项",
      description: "icon 字段放 16px 线描图标；危险项文字转 danger 色。",
      code: `<Dropdown\n  arrow\n  trigger={<Button variant="ghost">画卷操作</Button>}\n  items={[\n    { key: "share", label: "分享", icon: <Icon name="right" /> },\n    { key: "rename", label: "重命名", icon: <Icon name="edit" /> },\n    { key: "del", label: "删除", icon: <Icon name="close" />, danger: true },\n  ]}\n/>`,
      render: () => (
        <Dropdown
          arrow
          trigger={<Button variant="ghost">画卷操作</Button>}
          items={[
            { key: "share", label: "分享", icon: <Icon name="right" /> },
            { key: "rename", label: "重命名", icon: <Icon name="edit" /> },
            { key: "del", label: "删除", icon: <Icon name="close" />, danger: true },
          ]}
        />
      ),
    },
  ],
  api: [
    {
      section: "DropdownProps",
      rows: [
        { name: "items", type: "DropdownItem[]", required: true, description: "菜单项" },
        { name: "trigger", type: "ReactElement", required: true, description: "触发器：单一元素，打开状态与点击事件自动注入" },
        { name: "open / defaultOpen", type: "boolean", description: "受控 / 非受控打开状态" },
        { name: "onOpenChange", type: "(open: boolean) => void", description: "打开状态变化回调" },
        { name: "onSelect", type: "(key: string) => void", description: "选中某项（disabled 不触发）；选中后自动关闭" },
        { name: "placement", type: "Floating 支持的位置", default: '"bottom-start"', description: "首选位置；放不下自动翻转 / 贴边收齐" },
        { name: "arrow", type: "boolean", default: "false", description: "触发器右侧追加下箭头（点箭头同样开合，展开旋转 180°）" },
      ],
    },
    {
      section: "DropdownItem",
      rows: [
        { name: "key", type: "string", required: true, description: "唯一键" },
        { name: "label", type: "ReactNode", required: true, description: "菜单项文字" },
        { name: "icon", type: "ReactNode", description: "前置 16px 线描图标" },
        { name: "danger", type: "boolean", description: "危险操作（删除等）：danger 文字色 + 上方 1px 隔离线" },
        { name: "disabled", type: "boolean", description: "禁用项" },
      ],
    },
  ],
};

const tooltip: DocEntry = {
  id: "tooltip",
  title: "Tooltip",
  subtitle: "提示",
  description: "墨色底 + 底部 4px 箭头的悬停提示；悬停 / 聚焦显示，关闭时不抢焦点。",
  demos: [
    {
      title: "基本用法",
      code: `<Tooltip title="装裱术语：以薄纸托画心">\n  <Button variant="ghost">悬停提示</Button>\n</Tooltip>`,
      render: () => (
        <Tooltip title="装裱术语：以薄纸托画心">
          <Button variant="ghost">悬停提示</Button>
        </Tooltip>
      ),
    },
  ],
  api: [
    {
      section: "TooltipProps",
      rows: [
        { name: "title", type: "ReactNode", required: true, description: "提示文案" },
        { name: "children", type: "ReactNode", required: true, description: "触发器；纯文本时包一层可聚焦的触发器元素" },
        { name: "placement", type: "Floating 支持的位置", default: '"top-center"', description: "首选位置（箭头在提示底部）" },
      ],
    },
  ],
};

const popover: DocEntry = {
  id: "popover",
  title: "Popover",
  subtitle: "气泡卡片",
  description: "点击触发、可带标题的锚点面板；无 title 时建议传 ariaLabel。",
  demos: [
    {
      title: "基本用法",
      code: `<Popover trigger={<Button variant="ghost">说明</Button>} title="装裱说明" content="以宋锦包边，四角加护。" />`,
      render: () => (
        <Popover trigger={<Button variant="ghost">说明</Button>} title="装裱说明" content="以宋锦包边，四角加护。" />
      ),
    },
  ],
  api: [
    {
      section: "PopoverProps",
      rows: [
        { name: "content", type: "ReactNode", required: true, description: "面板内容" },
        { name: "title", type: "ReactNode", description: "面板标题，可选；有 title 时 aria-labelledby 关联，无 title 时用 ariaLabel" },
        { name: "trigger", type: "ReactNode", required: true, description: "触发器：单一元素，点击切换打开状态" },
        { name: "open / defaultOpen", type: "boolean", description: "受控 / 非受控打开状态" },
        { name: "onOpenChange", type: "(open: boolean) => void", description: "打开状态变化回调" },
        { name: "placement", type: "Floating 支持的位置", default: '"bottom-start"', description: "首选位置" },
        { name: "ariaLabel", type: "string", description: "面板的可访问名称（无 title 时建议提供）" },
      ],
    },
  ],
};

const popconfirm: DocEntry = {
  id: "popconfirm",
  title: "Popconfirm",
  subtitle: "气泡确认",
  description: "轻量二次确认：默认焦点在取消；danger 变体确认按钮转危险形态。",
  demos: [
    {
      title: "危险确认",
      code: `<Popconfirm trigger={<Button variant="danger">删除画卷</Button>}\n  title="确定删除？" description="删除后不可恢复。"\n  danger onConfirm={() => {}} />`,
      render: () => (
        <Popconfirm
          trigger={<Button variant="danger">删除画卷</Button>}
          title="确定删除？"
          description="删除后不可恢复。"
          danger
          onConfirm={() => undefined}
        />
      ),
    },
  ],
  api: [
    {
      section: "PopconfirmProps",
      rows: [
        { name: "title", type: "ReactNode", required: true, description: "标题：确认问句" },
        { name: "description", type: "ReactNode", description: "补充说明，可选" },
        { name: "trigger", type: "ReactNode", required: true, description: "触发器：单一元素，点击打开确认面板" },
        { name: "okText / cancelText", type: "string", description: "确认 / 取消按钮文字" },
        { name: "danger", type: "boolean", default: "false", description: "危险确认：确认按钮转 danger 形态" },
        { name: "open / defaultOpen", type: "boolean", description: "受控 / 非受控打开状态" },
        { name: "onOpenChange", type: "(open: boolean) => void", description: "打开状态变化回调" },
        { name: "onConfirm / onCancel", type: "() => void", description: "确认 / 取消回调" },
        { name: "placement", type: "Floating 支持的位置", description: "首选位置" },
      ],
    },
  ],
};

const select: DocEntry = {
  id: "select",
  title: "Select",
  subtitle: "选择器",
  description: "下划线触发器 + 箭头 180° 旋转；单 / 多选；多选回显弱化标签可移除，>3 折叠 +N；matchWidth。",
  demos: [
    {
      title: "单选与多选",
      code: `<Select options={options} defaultValue={["shan"]} label="画类" />\n<Select options={options} multiple defaultValue={["shan", "hua"]} label="多选" />`,
      render: () => (
        <>
          <Select options={options} defaultValue={["shan"]} label="画类" />
          <Select options={options} multiple defaultValue={["shan", "hua"]} label="多选" />
        </>
      ),
    },
  ],
  api: [
    {
      section: "SelectProps",
      rows: [
        { name: "options", type: "SelectOption[]", required: true, description: "选项数据" },
        { name: "value / defaultValue", type: "string[]", description: "选中值；内部统一为数组（单选时长度 ≤ 1）" },
        { name: "onChange", type: "(value: string[]) => void", description: "选中值变化回调" },
        { name: "multiple", type: "boolean", default: "false", description: "多选：面板保持打开，回显弱化标签可移除，>3 折叠 +N" },
        { name: "placeholder", type: "string", description: "占位文字" },
        { name: "disabled", type: "boolean", description: "禁用" },
        { name: "label", type: "string", description: "标签在上" },
      ],
    },
    {
      section: "SelectOption",
      rows: [
        { name: "value", type: "string", required: true, description: "选项值" },
        { name: "label", type: "ReactNode", required: true, description: "选项文字" },
        { name: "disabled", type: "boolean", description: "禁用选项" },
      ],
    },
  ],
};

function ModalDemo() {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const boxRef = useRef<HTMLDivElement | null>(null);
  return (
    <div ref={boxRef} className="doc-overlay-box">
      <Button onClick={() => setOpen(true)}>打开对话框</Button>
      <Button variant="ghost" onClick={() => setConfirm(true)}>确认形态</Button>
      <p>遮罩与面板只在画布内（container），不锁页面滚动。</p>
      <Modal
        container={() => boxRef.current}
        open={open}
        title="题跋考证"
        footer={<Button onClick={() => setOpen(false)}>关闭</Button>}
        onCancel={() => setOpen(false)}
      >
        <Paragraph>此卷经明人重裱，原签已失。</Paragraph>
      </Modal>
      <Modal
        container={() => boxRef.current}
        open={confirm}
        title="删除画卷？"
        confirm
        danger
        okText="删除"
        onOk={() => setConfirm(false)}
        onCancel={() => setConfirm(false)}
      >
        <Paragraph>删除后不可恢复。</Paragraph>
      </Modal>
    </div>
  );
}

const modal: DocEntry = {
  id: "modal",
  title: "Modal",
  subtitle: "对话框",
  description: "480 宽模态层：遮罩 scrim、滚动锁、焦点锁与 Esc；确认形态带 24px 圆形「？」徽章。",
  demos: [
    {
      title: "普通与确认形态",
      description: "Esc / 遮罩点击 / 关闭按钮三路径都会走 onCancel。",
      code: `<Modal open={open} title="题跋考证" footer={…} onCancel={…}>\n  <Paragraph>此卷经明人重裱，原签已失。</Paragraph>\n</Modal>\n<Modal open={confirm} title="删除画卷？" confirm danger okText="删除" … />`,
      render: () => <ModalDemo />,
    },
  ],
  api: [
    {
      section: "ModalProps",
      rows: [
        { name: "open", type: "boolean", required: true, description: "受控显示" },
        { name: "title", type: "ReactNode", description: "标题" },
        { name: "confirm", type: "boolean", default: "false", description: "确认形态：标题前置 24px 圆形「？」徽章，底部固定确认/取消两按钮" },
        { name: "danger", type: "boolean", default: "false", description: "危险确认：徽章与确认按钮转 danger" },
        { name: "okText / cancelText", type: "string", description: "确认 / 取消按钮文字" },
        { name: "onOk", type: "() => void", description: "确认回调" },
        { name: "onCancel", type: "() => void", description: "取消回调（Esc / 遮罩点击也走取消）" },
        { name: "footer", type: "ReactNode", description: "底部操作插槽（非确认形态）" },
        { name: "width", type: "number | string", default: "480", description: "面板宽度，≤ 480" },
        { name: "closeOnScrim", type: "boolean", default: "true", description: "点击遮罩关闭" },
        { name: "container", type: "() => HTMLElement", description: "容器内渲染：遮罩与面板只覆盖该容器（absolute），不锁 body 滚动；缺省 fixed 全屏" },
      ],
    },
  ],
};

function DrawerDemo() {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement | null>(null);
  return (
    <div ref={boxRef} className="doc-overlay-box">
      <Button onClick={() => setOpen(true)}>打开侧栏</Button>
      <p>抽屉从画布右侧滑入（container），不遮盖文档页。</p>
      <Drawer
        container={() => boxRef.current}
        open={open}
        title="画卷清单"
        onClose={() => setOpen(false)}
        footer={<Button variant="primary" onClick={() => setOpen(false)}>完成</Button>}
      >
        <Paragraph>共 12 卷，其中 3 卷待修复。</Paragraph>
      </Drawer>
    </div>
  );
}

const drawer: DocEntry = {
  id: "drawer",
  title: "Drawer",
  subtitle: "抽屉",
  description: "400 宽侧滑面板：left / right 双向；非贴边侧 2px 圆角；关闭按钮 / Esc / 遮罩三路径。",
  demos: [
    {
      title: "基本用法",
      code: `<Drawer open={open} title="画卷清单" onClose={…} footer={…}>\n  <Paragraph>共 12 卷，其中 3 卷待修复。</Paragraph>\n</Drawer>`,
      render: () => <DrawerDemo />,
    },
  ],
  api: [
    {
      section: "DrawerProps",
      rows: [
        { name: "open", type: "boolean", required: true, description: "受控显示" },
        { name: "title", type: "ReactNode", description: "标题" },
        { name: "children", type: "ReactNode", description: "内容" },
        { name: "onClose", type: "() => void", required: true, description: "关闭回调（关闭按钮 / Esc / 遮罩三路径）" },
        { name: "footer", type: "ReactNode", description: "底部操作插槽" },
        { name: "placement", type: '"left" | "right"', default: '"right"', description: "侧滑方向" },
        { name: "closeOnScrim", type: "boolean", default: "true", description: "点击遮罩关闭" },
        { name: "container", type: "() => HTMLElement", description: "容器内渲染：遮罩与抽屉只覆盖该容器（absolute），不锁 body 滚动；缺省 fixed 全屏" },
      ],
    },
  ],
};

function ToastDemo() {
  const [key, setKey] = useState(0);
  const [type, setType] = useState<"success" | "danger" | "warning" | "info">("success");
  const boxRef = useRef<HTMLDivElement | null>(null);
  const show = (t: "success" | "danger" | "warning" | "info") => {
    setType(t);
    setKey((k) => k + 1);
  };
  return (
    <div ref={boxRef} className="doc-overlay-box">
      <div style={{ display: "flex", gap: "var(--space-sm)", flexWrap: "wrap" }}>
        <Button onClick={() => show("success")}>成功</Button>
        <Button variant="danger" onClick={() => show("danger")}>失败</Button>
        <Button variant="ghost" onClick={() => show("warning")}>警告</Button>
        <Button variant="ghost" onClick={() => show("info")}>提示</Button>
      </div>
      <p>Toast 出现在画布底部居中（container）。</p>
      {key > 0 && (
        <Toast
          key={key}
          defaultOpen
          type={type}
          container={() => boxRef.current}
          content={
            type === "success" ? "已保存到草稿箱"
            : type === "danger" ? "保存失败，请重试"
            : type === "warning" ? "画卷尺寸超过建议值"
            : "三千年读史，不外功名利禄"
          }
          onOpenChange={() => {}}
        />
      )}
    </div>
  );
}

function ToastAdvancedDemo() {
  const [key, setKey] = useState(0);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const show = () => setKey((k) => k + 1);
  return (
    <div ref={boxRef} className="doc-overlay-box">
      <div style={{ display: "flex", gap: "var(--space-sm)", flexWrap: "wrap" }}>
        <Button variant="ghost" onClick={show}>顶部提示</Button>
        <Button variant="ghost" onClick={show}>画布正中</Button>
        <Button variant="ghost" onClick={show}>不自动消失</Button>
      </div>
      {key > 0 && (
        <Toast
          key={key}
          defaultOpen
          closable
          container={() => boxRef.current}
          duration={key % 3 === 0 ? 0 : 3000}
          position={key % 3 === 1 ? "top" : key % 3 === 2 ? "center" : "bottom"}
          offset={key % 3 === 1 ? 24 : undefined}
          content={key % 3 === 0 ? "常驻提示：点击右侧 × 关闭" : "三千年读史，不外功名利禄"}
          onOpenChange={() => {}}
        />
      )}
    </div>
  );
}

const toast: DocEntry = {
  id: "toast",
  title: "Toast",
  subtitle: "轻提示",
  description:
    "轻反馈浮层：type 状态图标（success/danger/warning/info）、位置（顶部 / 底部 / 屏幕正中）与偏移、duration=0 常驻不消失、closable 关闭按钮；elevation-lg 投影、role=status 播报。",
  demos: [
    {
      title: "状态图标",
      description: "type 决定前置图标与颜色：success ✓ / danger ⊗ / warning ⚠ / info ⓘ；点击按钮在底部弹出对应类型。",
      code: `<Toast defaultOpen type="success" content="已保存到草稿箱" />\n<Toast defaultOpen type="danger" content="保存失败，请重试" />`,
      render: () => <ToastDemo />,
    },
    {
      title: "位置、偏移与常驻",
      description: "三个按钮分别演示顶部（offset 24）/ 屏幕正中 / duration=0 不自动消失（配合 closable 手动关闭）。",
      code: `<Toast position="top" offset={24} content="顶部提示" defaultOpen />\n<Toast position="center" content="屏幕正中" defaultOpen />\n<Toast duration={0} closable content="常驻提示：点击右侧 × 关闭" defaultOpen />`,
      render: () => <ToastAdvancedDemo />,
    },
  ],
  api: [
    {
      section: "ToastProps",
      rows: [
        { name: "content", type: "ReactNode", required: true, description: "提示内容" },
        { name: "open / defaultOpen", type: "boolean", description: "受控 / 非受控显示" },
        { name: "onOpenChange", type: "(open: boolean) => void", description: "显示状态变化回调" },
        { name: "duration", type: "number", default: "4000", description: "自动消失毫秒数；0 表示不自动消失（配合 closable 手动关闭）" },
        { name: "position", type: '"bottom" | "top" | "center"', default: '"bottom"', description: "出现位置：底部居中 / 顶部居中 / 屏幕正中" },
        { name: "offset", type: "number | string", description: "距对应屏幕边缘的偏移（数字按 px；center 时忽略），默认主题 space-lg" },
        { name: "type", type: '"success" | "danger" | "warning" | "info"', description: "状态类型：显示前置彩色图标" },
        { name: "container", type: "() => HTMLElement", description: "容器内渲染：定位由 fixed 改为 absolute（容器需 position:relative）；缺省 fixed 视口" },
        { name: "closable", type: "boolean", default: "false", description: "显示右侧关闭按钮（aria-label=关闭）" },
      ],
    },
  ],
};

function NotificationDemo() {
  const [key, setKey] = useState(0);
  const [type, setType] = useState<"success" | "danger">("success");
  const boxRef = useRef<HTMLDivElement | null>(null);
  const show = (t: "success" | "danger") => {
    setType(t);
    setKey((k) => k + 1);
  };
  return (
    <div ref={boxRef} className="doc-overlay-box">
      <div style={{ display: "flex", gap: "var(--space-sm)", flexWrap: "wrap" }}>
        <Button variant="ghost" onClick={() => show("success")}>成功通知</Button>
        <Button variant="danger" onClick={() => show("danger")}>错误通知</Button>
      </div>
      <p>通知堆叠在画布右上角（container），多次点击可堆叠。</p>
      {key > 0 && (
        <Notification
          key={key}
          defaultOpen
          container={() => boxRef.current}
          type={type}
          title={type === "success" ? "画卷已生成" : "生成失败"}
          content={type === "success" ? "点击查看详情。" : "网络超时，请稍后重试。"}
          duration={5000}
        />
      )}
    </div>
  );
}

const notification: DocEntry = {
  id: "notification",
  title: "Notification",
  subtitle: "通知",
  description: "右上角共享堆叠容器（#ax-notification-stack）：360 宽、状态圆点并入标题行，8s 或手动关闭。",
  demos: [
    {
      title: "基本用法",
      description: "点击按钮在右上角弹出通知；多次点击可堆叠。",
      code: `<Notification\n  defaultOpen\n  type="success"\n  title="画卷已生成"\n  content="点击查看详情。"\n  duration={5000}\n/>`,
      render: () => <NotificationDemo />,
    },
  ],
  api: [
    {
      section: "NotificationProps",
      rows: [
        { name: "title", type: "ReactNode", required: true, description: "标题（状态圆点并入标题行）" },
        { name: "content", type: "ReactNode", description: "内容" },
        { name: "type", type: '"success" | "danger"', default: '"success"', description: "状态圆点颜色" },
        { name: "open / defaultOpen", type: "boolean", description: "受控 / 非受控显示" },
        { name: "onOpenChange", type: "(open: boolean) => void", description: "显示状态变化回调" },
        { name: "duration", type: "number", default: "8000", description: "自动关闭毫秒数" },
        { name: "onClose", type: "() => void", description: "关闭回调" },
        { name: "container", type: "() => HTMLElement", description: "容器内渲染：堆叠容器建在该元素内（absolute）；缺省 fixed 视口右上" },
      ],
    },
  ],
};

export const overlayDocs: Record<string, DocEntry> = {
  dropdown,
  tooltip,
  popover,
  popconfirm,
  select,
  modal,
  drawer,
  toast,
  notification,
};
