import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useControllableState } from "../_hooks";
import { Icon } from "../Icon/Icon";
import { cx } from "../../utils";

export interface NotificationProps {
  title: ReactNode;
  content?: ReactNode;
  /** success / danger，默认 success；状态圆点并入标题行 */
  type?: "success" | "danger";
  /** 受控显示 */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 自动关闭毫秒数，默认 8000 */
  duration?: number;
  onClose?: () => void;
  /** 容器内渲染：传入后堆叠容器建在该元素内（absolute 定位，容器需 position:relative），不再固定到视口右上 */
  container?: () => HTMLElement | null;
  className?: string;
}

/** 右上堆叠容器：多个 Notification 共用，天然堆叠；传 container 时建在容器内（absolute 定位） */
function ensureStackHost(container?: () => HTMLElement | null): HTMLElement {
  const parent: HTMLElement | null = container ? container() : document.body;
  if (container && parent) {
    // 容器内：按类查找复用（多个 Notification 共享同一堆叠容器）
    let inner = parent.querySelector<HTMLElement>(":scope > .ax-notification-stack");
    if (!inner) {
      inner = document.createElement("div");
      inner.className = "ax-notification-stack ax-notification-stack--contained";
      parent.appendChild(inner);
    }
    return inner;
  }
  let host = document.getElementById("ax-notification-stack");
  if (!host) {
    host = document.createElement("div");
    host.id = "ax-notification-stack";
    // 定位样式挂在 .ax-notification-stack（fixed 右上堆叠），id 仅作查找
    host.className = "ax-notification-stack";
    document.body.appendChild(host);
  }
  return host;
}

/**
 * Notification：右上堆叠，宽 ≤ 360，surface + 1px 边 + 2px 圆角 + elevation-lg，内边距 20；
 * 状态圆点并入标题行（弹性居中，偏差 ≤1px）；8s 或手动关闭。
 */
export function Notification(props: NotificationProps) {
  const {
    title,
    content,
    type = "success",
    open: openProp,
    defaultOpen,
    onOpenChange,
    duration = 8000,
    onClose,
    container,
    className,
  } = props;
  const [open, setOpen] = useControllableState<boolean>(openProp, defaultOpen ?? false, onOpenChange);

  // 自动关闭走 close()，与手动关闭同一条回调路径（onClose 不漏发）；
  // duration=0 不自动关闭。close 经 ref 传递，避免 effect 闭包拿到过期回调。
  const closeRef = useRef<() => void>(() => {});
  useEffect(() => {
    if (!open || duration <= 0) return;
    const timer = window.setTimeout(() => closeRef.current(), duration);
    return () => window.clearTimeout(timer);
  }, [open, duration]);

  if (!open) return null;

  const close = () => {
    onClose?.();
    setOpen(false);
  };
  closeRef.current = close;

  const panel = (
    <div
      role="status"
      aria-label={typeof title === "string" ? title : undefined}
      className={cx("ax-notification", `ax-notification--${type}`, className)}
    >
      <div className="ax-notification__head">
        <span aria-hidden="true" className="ax-notification__dot" />
        <span className="ax-notification__title">{title}</span>
        <button
          type="button"
          className="ax-notification__close"
          aria-label="关闭通知"
          onClick={close}
        >
          <Icon name="close" size="sm" />
        </button>
      </div>
      {content !== undefined ? <div className="ax-notification__content">{content}</div> : null}
    </div>
  );

  return <StackPortal container={container}>{panel}</StackPortal>;
}

/** 渲染到右上堆叠容器；传 container 时容器建在调用方元素内；首次渲染返回空，保证服务端渲染安全 */
function StackPortal({ children, container }: { children: ReactNode; container?: () => HTMLElement | null }) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setHost(ensureStackHost(container));
    return () => {
      // 组件全部卸载后移除容器
      const current = document.getElementById("ax-notification-stack") ?? container?.()?.querySelector(":scope > .ax-notification-stack");
      if (current && current.childElementCount === 0) current.remove();
    };
    // container 为调用方传入的 getter，只在挂载时取一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return host ? createPortal(children, host) : null;
}
