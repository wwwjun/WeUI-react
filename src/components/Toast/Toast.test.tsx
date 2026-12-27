import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Toast } from "./Toast";

describe("Toast", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("open 渲染 role=status；自动 4s 消失", async () => {
    vi.useFakeTimers();
    const { rerender } = render(<Toast open content="已存入草稿匣" />);
    expect(screen.getByRole("status")).toHaveTextContent("已存入草稿匣");
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    rerender(<Toast open={false} content="已存入草稿匣" />);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("非受控：defaultOpen 后自动关闭并回触 onOpenChange", async () => {
    vi.useFakeTimers();
    const onOpenChange = vi.fn();
    render(<Toast defaultOpen content="复制成功" onOpenChange={onOpenChange} />);
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(onOpenChange).toHaveBeenLastCalledWith(false, true);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("duration 可覆盖", async () => {
    vi.useFakeTimers();
    const onOpenChange = vi.fn();
    render(<Toast defaultOpen duration={1000} content="快捷" onOpenChange={onOpenChange} />);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(onOpenChange).toHaveBeenLastCalledWith(false, true);
  });

  it("duration=0 不自动消失", async () => {
    vi.useFakeTimers();
    const onOpenChange = vi.fn();
    render(<Toast defaultOpen duration={0} content="常驻" onOpenChange={onOpenChange} />);
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("closable：关闭按钮点击后关闭并回触 onOpenChange(false)", async () => {
    const onOpenChange = vi.fn();
    render(<Toast defaultOpen closable content="可关闭" onOpenChange={onOpenChange} />);
    const close = screen.getByRole("button", { name: "关闭" });
    act(() => {
      close.click();
    });
    expect(onOpenChange).toHaveBeenLastCalledWith(false, true);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("position 与 offset：top 变体类 + 偏移写入对应边内联样式", () => {
    const { unmount } = render(<Toast open position="top" offset={24} content="顶部" />);
    const el = screen.getByRole("status");
    expect(el).toHaveClass("ax-toast--top");
    expect(el.style.top).toBe("24px");
    unmount();
    // bottom 偏移写入 bottom；center 不写偏移
    render(<Toast open position="bottom" offset="16px" content="底部" />);
    expect(screen.getByRole("status").style.bottom).toBe("16px");
  });

  it("type：渲染对应状态图标（svg 直接带图标类），无 type 时无图标", () => {
    const { unmount } = render(<Toast open type="success" content="成功" />);
    const icon = screen.getByRole("status").querySelector("svg.ax-toast__icon--success");
    expect(icon).not.toBeNull();
    expect(icon!.getAttribute("aria-hidden")).toBe("true");
    unmount();
    // 四种类型图标类名齐备
    for (const [type, cls] of [
      ["danger", "ax-toast__icon--danger"],
      ["warning", "ax-toast__icon--warning"],
      ["info", "ax-toast__icon--info"],
    ] as const) {
      const { unmount: u } = render(<Toast open type={type} content="提示" />);
      expect(screen.getByRole("status").querySelector(`.${cls}`)).toBeInTheDocument();
      u();
    }
    // 无 type：不渲染图标
    render(<Toast open content="无类型" />);
    expect(screen.getByRole("status").querySelector(".ax-toast__icon")).toBeNull();
  });
  it("container：portal 进容器且定位类改为 contained", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    host.style.position = "relative";
    render(<Toast open content="画布内提示" container={() => host} />);
    const toast = host.querySelector(".ax-toast--contained");
    expect(toast).not.toBeNull();
    expect(toast!.textContent).toContain("画布内提示");
    host.remove();
  });
});
