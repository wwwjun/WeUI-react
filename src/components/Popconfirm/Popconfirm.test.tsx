import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../Button/Button";
import { Popconfirm } from "./Popconfirm";

describe("Popconfirm", () => {
  it("点击触发器打开：标题、说明、两按钮齐全", async () => {
    render(
      <Popconfirm
        title="删除这条批注？"
        description="删除后不可恢复。"
        trigger={<Button>删除</Button>}
        danger
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "删除" }));
    expect(screen.getByText("删除这条批注？")).toBeInTheDocument();
    expect(screen.getByText("删除后不可恢复。")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "取消" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "确认" })).toBeInTheDocument();
  });

  it("默认焦点在取消按钮", async () => {
    render(<Popconfirm title="确认？" trigger={<Button>操作</Button>} defaultOpen />);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "取消" }));
  });

  it("确认 / 取消回调并自动关闭", async () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <Popconfirm
        title="确认？"
        trigger={<Button>操作</Button>}
        defaultOpen
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "确认" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
    expect(screen.queryByText("确认？")).toBeNull();

    await userEvent.click(screen.getByRole("button", { name: "操作" }));
    await userEvent.click(screen.getByRole("button", { name: "取消" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("打开后再点触发器收起（toggle）", async () => {
    render(<Popconfirm title="确认？" trigger={<Button>操作</Button>} />);
    const trigger = screen.getByRole("button", { name: "操作" });
    await userEvent.click(trigger);
    expect(screen.getByText("确认？")).toBeInTheDocument();
    await userEvent.click(trigger);
    expect(screen.queryByText("确认？")).toBeNull();
    // 关闭后可再次打开
    await userEvent.click(trigger);
    expect(screen.getByText("确认？")).toBeInTheDocument();
  });

  it("danger 确认按钮转 danger 形态", () => {
    render(<Popconfirm title="删除？" danger trigger={<Button>删除</Button>} defaultOpen />);
    expect(screen.getByRole("button", { name: "确认" }).className).toMatch(/ax-button--danger/);
  });
});
