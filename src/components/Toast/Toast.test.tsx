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
});
