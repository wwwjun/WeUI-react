import { useRef } from "react";
import {
  Image, Carousel, TimePicker, BackTop, FloatButton, FloatButtonGroup,
  Banner, Icon, Link,
} from "../../src/index";
import type { DocEntry } from "../types";

/** BackTop 容器内滚动 demo：外层 relative 包裹滚动区，按钮覆盖在滚动区右下（不随内容滚动） */
function BackTopBoxDemo() {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  return (
    <div className="doc-backtop-wrap">
      <div ref={scrollRef} className="doc-backtop-scroll">
        <p style={{ margin: "0 0 var(--space-sm)" }}>向下滚动这个方框（约 240px 高、内容 600px+）。</p>
        {Array.from({ length: 10 }, (_, i) => (
          <p key={i} style={{ margin: "0 0 var(--space-sm)", color: "var(--color-text-muted)" }}>
            第 {i + 1} 段：山水之间，笔墨为舟。滚动超过 80px 后，右下角出现回顶按钮。
          </p>
        ))}
      </div>
      <BackTop visibilityHeight={80} target={() => scrollRef.current!} />
    </div>
  );
}

/** Image demo：内联 SVG 封面图，离线也能稳定展示 */
const COVER =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="640" height="360" fill="#43554A"/><text x="320" y="196" fill="#FBF8F0" font-family="serif" font-size="64" text-anchor="middle">AxImage</text></svg>`,
  );

const image: DocEntry = {
  id: "image",
  title: "Image",
  subtitle: "图片",
  description: "固定比例容器防抖动：加载占位、失败同比例 1px 虚线框 + 整块可点重试；点击原图弹 Modal 预览。",
  demos: [
    {
      title: "加载与失败",
      description: "alt 必填；preview 可关闭。",
      code: `<Image src={cover} alt="青瓷碗示例图" />\n<Image src="https://broken.example/none.png" alt="必然失败图" preview={false} />`,
      render: () => (
        <>
          <div style={{ width: 240 }}>
            <Image src={COVER} alt="青瓷碗示例图" />
          </div>
          <div style={{ width: 240 }}>
            <Image src="https://broken.example/none.png" alt="必然失败图" preview={false} />
          </div>
        </>
      ),
    },
  ],
  api: [
    {
      section: "ImageProps",
      rows: [
        { name: "src", type: "string", required: true, description: "图片地址" },
        { name: "alt", type: "string", required: true, description: "必填替代文本" },
        { name: "ratio", type: "string", default: '"16 / 9"', description: "固定比例（CSS aspect-ratio 值）；固定比例容器防抖动" },
        { name: "preview", type: "boolean", default: "true", description: "点击原图弹出 Modal 预览" },
      ],
    },
  ],
};

const carousel: DocEntry = {
  id: "carousel",
  title: "Carousel",
  subtitle: "轮播",
  description: "16:9 固定比例容器 + translateX 轨道：左右箭头与键盘 ←→；自动播放底线 5s、悬停暂停、提供暂停按钮；reduced-motion 强制关闭。",
  demos: [
    {
      title: "基本用法",
      code: `<Carousel ariaLabel="馆藏轮播" slides={[\n  <div key="1">《溪山行旅》</div>,\n  <div key="2">《早春图》</div>,\n]} />`,
      render: () => (
        <div style={{ width: 480 }}>
          <Carousel
            ariaLabel="馆藏轮播"
            slides={[
              <div key="1" style={{ padding: "var(--space-xl)", textAlign: "center" }}>《溪山行旅》</div>,
              <div key="2" style={{ padding: "var(--space-xl)", textAlign: "center" }}>《早春图》</div>,
              <div key="3" style={{ padding: "var(--space-xl)", textAlign: "center" }}>《千里江山》</div>,
            ]}
          />
        </div>
      ),
    },
  ],
  api: [
    {
      section: "CarouselProps",
      rows: [
        { name: "slides", type: "ReactNode[]", required: true, description: "幻灯片内容数组，与视觉顺序一致" },
        { name: "interval", type: "number", default: "5000", description: "自动播放间隔（ms）；规范底线 5s，传入更小值会被抬到 5000" },
        { name: "autoplay", type: "boolean", default: "true", description: "是否自动播放；reduced-motion 环境下强制关闭" },
        { name: "showArrows", type: "boolean", default: "true", description: "是否显示左右箭头" },
        { name: "ariaLabel", type: "string", required: true, description: "无障碍名称" },
        { name: "onChange", type: "(index: number) => void", description: "切换回调" },
      ],
    },
  ],
};

const timePicker: DocEntry = {
  id: "time-picker",
  title: "TimePicker",
  subtitle: "时间选择",
  description: "手输 + Floating 时 / 分双列面板（列宽 64 / 高 320）：列内 ↑↓/Home/End 漫游，Enter 规范化提交手输。",
  demos: [
    {
      title: "基本用法",
      code: `<TimePicker defaultValue="09:30" />\n<TimePicker minuteStep={15} placeholder="每 15 分钟" />`,
      render: () => (
        <>
          <TimePicker defaultValue="09:30" />
          <TimePicker minuteStep={15} placeholder="每 15 分钟" />
        </>
      ),
    },
  ],
  api: [
    {
      section: "TimePickerProps",
      rows: [
        { name: "value / defaultValue", type: "string", description: "「HH:mm」格式" },
        { name: "onChange", type: "(time, prev) => void", description: "变化回调（双参数）" },
        { name: "minuteStep", type: "number", default: "1", description: "分钟间隔（1 / 5 / 15 等）" },
        { name: "disabled", type: "boolean", description: "禁用" },
        { name: "placeholder", type: "string", description: "占位文字" },
      ],
    },
  ],
};

const backTop: DocEntry = {
  id: "back-top",
  title: "BackTop",
  subtitle: "回到顶部",
  description: "滚动超过 visibilityHeight（默认 400px）时出现在右下固定 24；点击平滑回顶（尊重 reduced-motion）。传 target 可跟随任意滚动容器。",
  demos: [
    {
      title: "容器内滚动",
      description: "传 target 监听局部滚动容器：在下方框内滚动，按钮出现在框内右下。",
      code: `const boxRef = useRef<HTMLDivElement>(null);\n\n<div ref={boxRef} className="doc-backtop-box">\n  <p>…内容撑出滚动…</p>\n  <BackTop\n    visibilityHeight={80}\n    target={() => boxRef.current!}\n  />\n</div>`,
      render: BackTopBoxDemo,
    },
    {
      title: "跟随页面滚动",
      description: "默认跟随视口：滚动本页超过 100px 后，出现在视口右下角。",
      code: `<BackTop visibilityHeight={100} />`,
      render: () => (
        <div style={{ height: 120, display: "flex", alignItems: "center" }}>
          <span style={{ color: "var(--color-text-muted)", fontSize: "var(--text-sm)" }}>滚动本页试试 → 视口右下角</span>
          <BackTop visibilityHeight={100} />
        </div>
      ),
    },
  ],
  api: [
    {
      section: "BackTopProps",
      rows: [
        { name: "visibilityHeight", type: "number", default: "400", description: "滚动超过该值（px）时出现" },
        { name: "target", type: "() => HTMLElement", description: "滚动容器 getter；缺省跟随视口（window），传入后定位改为容器内 absolute" },
        { name: "onClick", type: "() => void", description: "点击回调" },
      ],
    },
  ],
};

const floatButton: DocEntry = {
  id: "float-button",
  title: "FloatButton",
  subtitle: "悬浮按钮",
  description: "48px action 底反色图标方按钮，固定右下（BackTop 上方 56）；FloatButtonGroup 纵向堆叠，同屏 ≤ 1 组。",
  demos: [
    {
      title: "按钮与分组",
      description: "ariaLabel 必填（悬浮按钮没有可见文字）；dot 显示 8px danger 圆点徽标。",
      code: `<FloatButtonGroup>\n  <FloatButton ariaLabel="新建画卷" onClick={() => {}}>\n    <Icon name="plus" />\n  </FloatButton>\n  <FloatButton ariaLabel="消息通知" dot onClick={() => {}}>\n    <Icon name="edit" />\n  </FloatButton>\n</FloatButtonGroup>`,
      render: () => (
        <div className="doc-floatbox">
          <span style={{ color: "var(--color-text-muted)", fontSize: "var(--text-sm)" }}>悬浮按钮组（画布右下）</span>
          <FloatButtonGroup>
            <FloatButton ariaLabel="新建画卷" onClick={() => undefined}>
              <Icon name="plus" />
            </FloatButton>
            <FloatButton ariaLabel="消息通知" dot onClick={() => undefined}>
              <Icon name="edit" />
            </FloatButton>
          </FloatButtonGroup>
        </div>
      ),
    },
  ],
  api: [
    {
      section: "FloatButtonProps",
      rows: [
        { name: "children", type: "ReactNode", required: true, description: "按钮内容，通常为 <Icon name=\"...\" />" },
        { name: "ariaLabel", type: "string", required: true, description: "无障碍名称必填：悬浮按钮没有可见文字" },
        { name: "onClick", type: "() => void", description: "点击回调" },
        { name: "disabled", type: "boolean", description: "禁用（五态同 Button）" },
        { name: "dot", type: "boolean", default: "false", description: "显示 8px danger 圆点徽标（有新内容）" },
      ],
    },
    {
      section: "FloatButtonGroupProps",
      rows: [{ name: "children", type: "ReactNode", required: true, description: "FloatButton 列表；纵向堆叠固定角落，组内按钮转 static" }],
    },
  ],
};

const banner: DocEntry = {
  id: "banner",
  title: "Banner",
  subtitle: "横幅",
  description: "页面顶部全宽通知条：16px 四态状态图标 + 文案 + 操作插槽；closable 关闭偏好可用 storageKey 持久化。",
  demos: [
    {
      title: "四态与关闭",
      code: `<Banner closable storageKey="doc-maintenance">\n  馆藏系统将于本周日 02:00–04:00 停机维护。\n</Banner>\n<Banner variant="success" action={<Link href="#">查看公告</Link>}>\n  新增三卷宋画高清影像已上线。\n</Banner>\n<Banner variant="danger" urgent>\n  网络异常，部分影像暂时无法加载。\n</Banner>`,
      render: () => (
        <div style={{ width: "100%", display: "grid", gap: "var(--space-sm)" }}>
          <Banner closable storageKey="doc-maintenance">
            馆藏系统将于本周日 02:00–04:00 停机维护。
          </Banner>
          <Banner variant="success" action={<Link href="#/components/banner">查看公告</Link>}>
            新增三卷宋画高清影像已上线。
          </Banner>
          <Banner variant="danger" urgent>
            网络异常，部分影像暂时无法加载。
          </Banner>
        </div>
      ),
      block: true,
    },
  ],
  api: [
    {
      section: "BannerProps",
      rows: [
        { name: "variant", type: '"info" | "success" | "warning" | "danger"', default: '"info"', description: "四类状态" },
        { name: "children", type: "ReactNode", required: true, description: "文案" },
        { name: "action", type: "ReactNode", description: "操作插槽（链接或按钮）" },
        { name: "closable", type: "boolean", default: "false", description: "是否可关闭" },
        { name: "onClose", type: "() => void", description: "关闭回调" },
        { name: "storageKey", type: "string", description: "传入则关闭偏好持久化到 localStorage，刷新后不再出现" },
        { name: "urgent", type: "boolean", default: "false", description: "紧急横幅用 role=alert，默认 role=status" },
      ],
    },
  ],
};

export const miscDocs: Record<string, DocEntry> = {
  image,
  carousel,
  "time-picker": timePicker,
  "back-top": backTop,
  "float-button": floatButton,
  banner,
};
