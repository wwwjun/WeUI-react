import { useEffect, useState } from "react";
import { cx } from "../../utils";
import { Icon } from "../Icon/Icon";

export interface BackTopProps {
  /** 滚动超过该值（px）时出现，默认 400 */
  visibilityHeight?: number;
  /** 滚动容器 getter；缺省跟随视口（window）。传入元素时监听其滚动、点击回滚该容器（配合外层 position:relative，覆盖定位改为 absolute） */
  target?: () => HTMLElement;
  onClick?: () => void;
  className?: string;
}

/** 是否偏好减少动效（JS 侧判断，CSS 侧另有媒体查询） */
function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * BackTop：40px 方框按钮 + 上箭头；滚动 > 400px 出现；固定右下 24；
 * 出现/消失只用透明度；点击平滑回顶，reduced-motion 直接跳顶。
 * 传 target 后监听指定容器（用于文档/页面内局部滚动演示）。
 */
export function BackTop(props: BackTopProps) {
  const { visibilityHeight = 400, target, onClick, className } = props;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const container = target?.();
    const getScrollTop = () => (container ? container.scrollTop : window.scrollY);
    const onScroll = () => setVisible(getScrollTop() > visibilityHeight);
    onScroll();
    const node: HTMLElement | Window = container ?? window;
    node.addEventListener("scroll", onScroll, { passive: true });
    return () => node.removeEventListener("scroll", onScroll);
  }, [visibilityHeight, target]);

  const goTop = () => {
    const container = target?.();
    const behavior = prefersReducedMotion() ? ("auto" as const) : ("smooth" as const);
    if (container) container.scrollTo({ top: 0, behavior });
    else window.scrollTo({ top: 0, behavior });
    onClick?.();
  };

  return (
    <button
      type="button"
      aria-label="回到顶部"
      aria-hidden={!visible || undefined}
      tabIndex={visible ? 0 : -1}
      className={cx("ax-backtop", "ax-hit-area", { "ax-backtop--hidden": !visible }, className)}
      onClick={goTop}
    >
      <Icon name="arrow-up" />
    </button>
  );
}
