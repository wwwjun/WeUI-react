import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Tooltip } from "./Tooltip";

describe("Tooltip", () => {
  it("悬停显示 tooltip，aria-describedby 关联", async () => {
    render(
      <Tooltip title="装裱术语：以薄纸托画心">
        <button type="button">覆背</button>
      </Tooltip>,
    );
    const trigger = screen.getByRole("button", { name: "覆背" });
    expect(screen.queryByRole("tooltip")).toBeNull();
    fireEvent.mouseEnter(trigger);
    const tip = screen.getByRole("tooltip");
    expect(tip).toHaveTextContent("装裱术语");
    expect(trigger).toHaveAttribute("aria-describedby", tip.id);
    // React 合成 onMouseLeave 由原生 mouseout 派生；移出后延迟 120ms 收起
    fireEvent.mouseOut(trigger);
    expect(screen.queryByRole("tooltip")).not.toBeNull();
    await new Promise((r) => setTimeout(r, 150));
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("移入提示框取消收起（mouse bridge 不闪关）", async () => {
    render(
      <Tooltip title="装裱术语">
        <button type="button">覆背</button>
      </Tooltip>,
    );
    const trigger = screen.getByRole("button", { name: "覆背" });
    fireEvent.mouseEnter(trigger);
    const tip = screen.getByRole("tooltip");
    // 移出触发器、移入提示框：延迟收起被取消
    fireEvent.mouseOut(trigger);
    fireEvent.mouseEnter(tip);
    await new Promise((r) => setTimeout(r, 200));
    expect(screen.queryByRole("tooltip")).not.toBeNull();
    // 移出提示框后才真正收起
    fireEvent.mouseLeave(tip);
    await new Promise((r) => setTimeout(r, 200));
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("聚焦显示；纯文本触发器自动包一层可聚焦元素", async () => {
    render(<Tooltip title="帮助">覆背</Tooltip>);
    const trigger = screen.getByText("覆背");
    expect(trigger).toHaveClass("ax-tooltip__trigger");
    expect(trigger).toHaveAttribute("tabindex", "0");
    await userEvent.tab();
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
  });
});
