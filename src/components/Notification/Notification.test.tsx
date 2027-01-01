import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Notification } from "./Notification";

describe("Notification", () => {
  afterEach(() => {
    vi.useRealTimers();
    document.getElementById("ax-notification-stack")?.remove();
  });

  it("右上堆叠容器：渲染进共享 host，多条堆叠", () => {
    render(
      <div>
        <Notification defaultOpen title="画卷已生成" content="点击查看。" />
        <Notification defaultOpen title="导出失败" type="danger" content="重试或另存。" />
      </div>,
    );
    const host = document.getElementById("ax-notification-stack");
    expect(host).not.toBeNull();
    expect(host!.querySelectorAll(".ax-notification")).toHaveLength(2);
  });

  it("状态圆点并入标题行；danger 变体", () => {
    render(<Notification defaultOpen type="danger" title="导出失败" content="重试或另存。" />);
    const item = screen.getByRole("status");
    expect(item).toHaveClass("ax-notification--danger");
    expect(item.querySelector(".ax-notification__dot")).not.toBeNull();
    expect(item.querySelector(".ax-notification__head")).not.toBeNull();
  });

  it("8s 自动关闭", () => {
    vi.useFakeTimers();
    const onOpenChange = vi.fn();
    render(
      <Notification defaultOpen title="画卷已生成" onOpenChange={onOpenChange} />,
    );
    act(() => {
      vi.advanceTimersByTime(8000);
    });
    expect(onOpenChange).toHaveBeenLastCalledWith(false, true);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("手动关闭回触 onClose", async () => {
    const onClose = vi.fn();
    render(<Notification defaultOpen title="第二条" onClose={onClose} />);
    await userEvent.click(screen.getByRole("button", { name: "关闭通知" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("status")).toBeNull();
  });
  it("container：堆叠容器建在调用方元素内（absolute）", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    host.style.position = "relative";
    render(<Notification defaultOpen title="画布内通知" container={() => host} />);
    const stack = host.querySelector(":scope > .ax-notification-stack--contained");
    expect(stack).not.toBeNull();
    expect(stack!.contains(screen.getByRole("status"))).toBe(true);
    // 视口级共享 host 未被创建
    expect(document.getElementById("ax-notification-stack")).toBeNull();
    host.remove();
  });

  it("受控只通知：父级不回写时通知保持显示", async () => {
    const onOpenChange = vi.fn();
    render(<Notification open title="受控通知" onOpenChange={onOpenChange} />);
    expect(screen.getByRole("status")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "关闭通知" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false, true);
    // 受控：props.open 未变，通知仍显示
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("duration=0 不自动关闭；到点关闭触发 onClose 一次", async () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const { unmount } = render(<Notification defaultOpen title="到点通知" duration={8000} onClose={onClose} />);
    vi.advanceTimersByTime(8000);
    await act(async () => {});
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("status")).toBeNull();
    unmount();

    const onClose2 = vi.fn();
    render(<Notification defaultOpen title="常驻通知" duration={0} onClose={onClose2} />);
    vi.advanceTimersByTime(60_000);
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(onClose2).not.toHaveBeenCalled();
    vi.useRealTimers();
  });
});
