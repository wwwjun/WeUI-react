import { useEffect, type CSSProperties, type ReactNode } from "react";
import { Portal } from "../_floating";
import { useControllableState } from "../_hooks";
import { cx } from "../../utils";

/** 出现位置：bottom 底部居中（默认）/ top 顶部居中 / center 屏幕正中 */
export type ToastPosition = "bottom" | "top" | "center";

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
  /** 显示右侧关闭按钮 */
  closable?: boolean;
  className?: string;
}

/**
 * Toast：单条轻反馈；surface + 1px 边、无投影；进入只做透明度；role="status"。
 * 支持位置（top/bottom/center）与偏移、duration=0 不自动消失、closable 关闭按钮。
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
    <Portal>
      <div
        role="status"
        className={cx("ax-toast", position !== "bottom" && `ax-toast--${position}`, className)}
        style={style}
      >
        <span className="ax-toast__content">{content}</span>
        {closable ? (
          <button type="button" className="ax-toast__close" aria-label="关闭" onClick={() => setOpen(false)}>
            ×
          </button>
        ) : null}
      </div>
    </Portal>
  );
}
