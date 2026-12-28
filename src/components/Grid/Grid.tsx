import { Children, isValidElement, type CSSProperties, type ReactNode } from "react";
import { cx } from "../../utils";

export type SpaceSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl";
export type SpaceDirection = "horizontal" | "vertical";
export type SpaceAlign = "start" | "center" | "end" | "baseline";

export interface SpaceProps {
  /** 间距：阶梯取 space token（默认 sm）；或像素数、[水平, 垂直] 像素元组 */
  size?: SpaceSize | number | [number, number];
  /** 排列方向，默认水平 */
  direction?: SpaceDirection;
  /** 允许换行（仅水平方向有意义） */
  wrap?: boolean;
  /** 交叉轴对齐，默认 center */
  align?: SpaceAlign;
  /** 相邻子项之间插入的分隔内容 */
  split?: ReactNode;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

/** Space · 间距容器：用 gap 表达间距，不用空 div；阶梯取 space token，数值走 inline style */
export function Space({
  size = "sm",
  direction = "horizontal",
  wrap = false,
  align = "center",
  split,
  className,
  style,
  children,
}: SpaceProps) {
  const items = Children.toArray(children);
  // 阶梯 → 修饰类；数值 / [水平, 垂直] → inline gap（[h, v] 换算为 gap: v h）
  const sizeCls = typeof size === "string" ? `ax-space--${size}` : undefined;
  const gapStyle: CSSProperties | undefined =
    typeof size === "number" ? { gap: size } : Array.isArray(size) ? { gap: `${size[1]}px ${size[0]}px` } : undefined;
  return (
    <div
      className={cx(
        "ax-space",
        sizeCls,
        align !== "center" && `ax-space--align-${align}`,
        direction === "vertical" && "ax-space--vertical",
        wrap && "ax-space--wrap",
        className,
      )}
      style={{ ...gapStyle, ...style }}
    >
      {items.map((item, index) => (
        <div className="ax-space__item" key={index}>
          {item}
          {split && index < items.length - 1 ? (
            <span className="ax-space__split" aria-hidden="true">
              {split}
            </span>
          ) : null}
        </div>
      ))}
    </div>
  );
}

export type RowGutter = "xs" | "sm" | "md" | "lg" | "xl";

export interface RowProps {
  /** 列间距：阶梯（默认 md）；或像素数、[水平, 垂直] 像素元组 */
  gutter?: RowGutter | number | [number, number];
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

/** Row · 12 列栅格容器，窄屏堆叠为 1 列 */
export function Row({ gutter = "md", className, style, children }: RowProps) {
  const gutterCls = typeof gutter === "string" && gutter !== "md" ? `ax-row--gutter-${gutter}` : undefined;
  // 数值 / [水平, 垂直] → 自定义属性下发：水平为列间距，垂直为行间距
  const gutterStyle: CSSProperties | undefined =
    typeof gutter === "number"
      ? ({ "--row-gutter": `${gutter}px`, "--row-gutter-y": `${gutter}px` } as CSSProperties)
      : Array.isArray(gutter)
        ? ({ "--row-gutter": `${gutter[0]}px`, "--row-gutter-y": `${gutter[1]}px` } as CSSProperties)
        : undefined;
  return (
    <div className={cx("ax-row", gutterCls, className)} style={{ ...gutterStyle, ...style }}>
      {children}
    </div>
  );
}

export type ColSpan = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export type ColOffset = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;

export interface ColProps {
  /** 占列数 1–12，默认 12（整行） */
  span?: ColSpan;
  /** 左侧空出的列数 0–11，默认 0 */
  offset?: ColOffset;
  /** <576px 时的跨列数 */
  xs?: ColSpan;
  /** ≥576px 时的跨列数 */
  sm?: ColSpan;
  /** ≥768px 时的跨列数 */
  md?: ColSpan;
  /** ≥992px 时的跨列数 */
  lg?: ColSpan;
  className?: string;
  children?: ReactNode;
}

/** Col · 栅格列：span 只取 1–12；offset 空列；xs/sm/md/lg 按断点覆盖跨列数 */
export function Col({ span = 12, offset = 0, xs, sm, md, lg, className, children }: ColProps) {
  return (
    <div
      className={cx(
        "ax-col",
        `ax-col--${span}`,
        offset > 0 && `ax-col--offset-${offset}`,
        xs !== undefined && `ax-col--xs-${xs}`,
        sm !== undefined && `ax-col--sm-${sm}`,
        md !== undefined && `ax-col--md-${md}`,
        lg !== undefined && `ax-col--lg-${lg}`,
        className,
      )}
    >
      {children}
    </div>
  );
}

function isSider(child: ReactNode): boolean {
  return isValidElement(child) && (child.type === Sider || (child.type as { displayName?: string })?.displayName === "Layout.Sider");
}

export interface LayoutProps {
  /** 含侧栏时切换为横向骨架；缺省时自动检测直接子级中的 Sider */
  hasSider?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

function LayoutBase({ hasSider, className, style, children }: LayoutProps) {
  const auto = Children.toArray(children).some(isSider);
  return (
    <section className={cx("ax-layout", (hasSider ?? auto) && "ax-layout--has-sider", className)} style={style}>
      {children}
    </section>
  );
}

export interface LayoutPartProps {
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export interface SiderProps extends LayoutPartProps {
  /** 侧栏定宽（px），默认由内容撑开 */
  width?: number;
}

function Header({ className, style, children }: LayoutPartProps) {
  return <header className={cx("ax-layout__header", className)} style={style}>{children}</header>;
}

function Sider({ width, className, style, children }: SiderProps) {
  return (
    <aside
      className={cx("ax-layout__sider", className)}
      style={width !== undefined ? { flex: `0 0 ${width}px`, width, ...style } : style}
    >
      {children}
    </aside>
  );
}

function Content({ className, style, children }: LayoutPartProps) {
  return <main className={cx("ax-layout__content", className)} style={style}>{children}</main>;
}

function Footer({ className, style, children }: LayoutPartProps) {
  return <footer className={cx("ax-layout__footer", className)} style={style}>{children}</footer>;
}

/** Layout · 页面骨架：Header / Sider / Content / Footer；窄屏侧栏回到内容上方 */
export const Layout = Object.assign(LayoutBase, {
  Header,
  Sider,
  Content,
  Footer,
});
