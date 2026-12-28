import { useEffect, type CSSProperties, type ReactNode } from "react";
import { Portal } from "../_floating";
import { useControllableState } from "../_hooks";
import { Icon, type IconName } from "../Icon/Icon";
import { cx } from "../../utils";

/** 出现位置：bottom 底部居中（默认）/ top 顶部居中 / center 屏幕正中 */
export type ToastPosition = "bottom" | "top" | "center";

/** 状态类型：决定前置图标与其颜色 */
export type ToastType = "success" | "danger" | "warning" | "info";

const TYPE_ICON: Record<ToastType, IconName> = {
  success: "check",
  danger: "error",
  warning: "warning",
  info: "info",
};

export interface ToastProps {
  content: ReactNode;
  /** 受控显示 */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 自动消失毫秒数；0 表示不自动消失（配合 closable 手动关闭），默认 4000 */
  duration?: number;
  /** 出现位置，默认 bottom */
  position?: ToastPosition;
  /** 距对应屏幕边缘的偏移（数字按 px；center 时忽略），默认跟随主题 space-lg */
  offset?: number | string;
  /** 状态类型：显示前置彩色图标（success ✓ / danger ⊗ / warning ⚠ / info ⓘ） */
  type?: ToastType;
  /** 容器内渲染：传入后 portal 到该容器，定位由 fixed 改为 absolute（容器需 position:relative），不再弹到视口 */
  container?: () => HTMLElement | null;
  /** 显示右侧关闭按钮 */
  closable?: boolean;
  className?: string;
}

/**
 * Toast：单条轻反馈；surface + 1px 边 + elevation-lg；进入只做透明度；role="status"。
 * 支持位置（top/bottom/center）与偏移、状态图标（type）、duration=0 不自动消失、closable 关闭按钮。
 */
export function Toast(props: ToastProps) {
  const {
    content,
    open: openProp,
    defaultOpen,
    onOpenChange,
    duration = 4000,
    position = "bottom",
    offset,
    type,
    container,
    closable = false,
    className,
  } = props;
  const [open, setOpen] = useControllableState<boolean>(openProp, defaultOpen ?? false, onOpenChange);

  useEffect(() => {
    if (!open || duration <= 0) return;
    const timer = window.setTimeout(() => setOpen(false), duration);
    return () => window.clearTimeout(timer);
  }, [open, duration, setOpen]);

  if (!open) return null;

  const style: CSSProperties | undefined =
    offset !== undefined && position !== "center"
      ? { [position]: typeof offset === "number" ? `${offset}px` : offset }
      : undefined;

  return (
    <Portal container={container}>
      <div
        role="status"
        className={cx(
          "ax-toast",
          position !== "bottom" && `ax-toast--${position}`,
          container && "ax-toast--contained",
          className,
        )}
        style={style}
      >
        {type ? (
          <Icon
            name={TYPE_ICON[type]}
            size="sm"
            aria-hidden="true"
            className={cx("ax-toast__icon", `ax-toast__icon--${type}`)}
          />
        ) : null}
        <span className="ax-toast__content">{content}</span>
        {closable ? (
          <button type="button" className="ax-toast__close" aria-label="关闭" onClick={() => setOpen(false)}>
            <Icon name="close" size="sm" />
          </button>
        ) : null}
      </div>
    </Portal>
  );
}
