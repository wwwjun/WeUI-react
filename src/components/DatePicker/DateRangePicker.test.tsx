import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DateRangePicker } from "./DateRangePicker";
import { Calendar } from "../Calendar/Calendar";

describe("DateRangePicker", () => {
  it("defaultValue 双输入回显；面板打开为双月历", async () => {
    render(<DateRangePicker defaultValue={["2026-01-05", "2026-01-18"]} />);
    const start = screen.getByLabelText("开始日期");
    const end = screen.getByLabelText("结束日期");
    expect(start).toHaveValue("2026-01-05");
    expect(end).toHaveValue("2026-01-18");
    await userEvent.click(start);
    expect(start).toHaveAttribute("aria-expanded", "true");
    // 双面板：两个 role=grid
    expect(screen.getAllByRole("grid").length).toBe(2);
  });

  it("两次点击选区间：第一击选起点、第二击选终点并关闭回调", async () => {
    const onChange = vi.fn();
    render(<DateRangePicker defaultValue={["2026-03-01", "2026-03-31"]} onChange={onChange} />);
    await userEvent.click(screen.getByLabelText("开始日期"));
    await userEvent.click(document.querySelector<HTMLElement>("[data-date='2026-03-10']")!);
    // 选终点期间悬停预览
    fireEvent.mouseEnter(document.querySelector<HTMLElement>("[data-date='2026-03-20']")!);
    expect(document.querySelectorAll(".ax-calendar__day--in-range").length).toBeGreaterThan(0);
    await userEvent.click(document.querySelector<HTMLElement>("[data-date='2026-03-20']")!);
    expect(onChange).toHaveBeenCalledWith(["2026-03-10", "2026-03-20"]);
    expect(screen.getByLabelText("开始日期")).toHaveValue("2026-03-10");
    expect(screen.getByLabelText("结束日期")).toHaveValue("2026-03-20");
    expect(screen.getByLabelText("开始日期")).toHaveAttribute("aria-expanded", "false");
  });

  it("终点早于起点：重新开始，不产生非法区间", async () => {
    const onChange = vi.fn();
    render(<DateRangePicker defaultValue={["2026-03-01", "2026-03-31"]} onChange={onChange} />);
    await userEvent.click(screen.getByLabelText("开始日期"));
    await userEvent.click(document.querySelector<HTMLElement>("[data-date='2026-03-10']")!);
    await userEvent.click(document.querySelector<HTMLElement>("[data-date='2026-03-05']")!);
    expect(onChange).not.toHaveBeenCalled();
    // 3-05 成为新起点，仍处于选终点阶段
    expect(screen.getByLabelText("开始日期")).toHaveValue("2026-03-05");
    await userEvent.click(document.querySelector<HTMLElement>("[data-date='2026-03-15']")!);
    expect(onChange).toHaveBeenCalledWith(["2026-03-05", "2026-03-15"]);
  });

  it("手输两端 Enter 提交；起点晚于终点不提交", async () => {
    const onChange = vi.fn();
    render(<DateRangePicker onChange={onChange} />);
    await userEvent.type(screen.getByLabelText("开始日期"), "2026-02-01");
    await userEvent.type(screen.getByLabelText("结束日期"), "2026-02-10{Enter}");
    expect(onChange).toHaveBeenCalledWith(["2026-02-01", "2026-02-10"]);
    onChange.mockClear();
    await userEvent.type(screen.getByLabelText("开始日期"), "2026-03-10{Enter}");
    // start 2026-03-10 > end 2026-02-10，非法不提交
    expect(onChange).not.toHaveBeenCalled();
  });

  it("allowClear 悬停清空回调 null", async () => {
    const onChange = vi.fn();
    const { container } = render(<DateRangePicker allowClear defaultValue={["2026-01-01", "2026-01-08"]} onChange={onChange} />);
    const root = container.querySelector(".ax-daterange")!;
    expect(root.querySelector(".ax-daterange__clear")).not.toBeNull();
    fireEvent.mouseDown(root.querySelector(".ax-daterange__clear")!);
    expect(onChange).toHaveBeenCalledWith(null);
    expect(screen.getByLabelText("开始日期")).toHaveValue("");
    expect(screen.getByLabelText("结束日期")).toHaveValue("");
  });

  it("disabledDate 禁用日不可选", async () => {
    const onChange = vi.fn();
    render(
      <DateRangePicker
        defaultValue={["2026-06-01", "2026-06-30"]}
        onChange={onChange}
        disabledDate={(d) => d.getDate() === 12}
      />,
    );
    await userEvent.click(screen.getByLabelText("开始日期"));
    await userEvent.click(document.querySelector<HTMLElement>("[data-date='2026-06-12']")!);
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByLabelText("开始日期")).toHaveValue("2026-06-01");
  });
});

describe("Calendar 扩展（RangePicker 支撑）", () => {
  it("受控 view + nav=next 仅渲染下月按钮；onViewChange 同步", async () => {
    const onViewChange = vi.fn();
    render(<Calendar view={{ year: 2026, month: 0 }} onViewChange={onViewChange} nav="next" />);
    expect(screen.queryByLabelText("上一个月")).toBeNull();
    expect(screen.getByText("2026 年 1 月")).toBeInTheDocument();
    await userEvent.click(screen.getByLabelText("下一个月"));
    expect(onViewChange).toHaveBeenCalledWith({ year: 2026, month: 1 });
  });

  it("range 高亮端点与中段", () => {
    const { container } = render(<Calendar range={["2026-01-10", "2026-01-14"]} defaultView={{ year: 2026, month: 0 }} />);
    expect(container.querySelector("[data-date='2026-01-10']")).toHaveClass("ax-calendar__day--selected");
    expect(container.querySelector("[data-date='2026-01-12']")).toHaveClass("ax-calendar__day--in-range");
    expect(container.querySelector("[data-date='2026-01-14']")).toHaveClass("ax-calendar__day--selected");
    expect(container.querySelector("[data-date='2026-01-20']")).not.toHaveClass("ax-calendar__day--in-range");
  });

  it("onDayHover 悬停回调与移出置空", async () => {
    const onDayHover = vi.fn();
    render(<Calendar onDayHover={onDayHover} defaultView={{ year: 2026, month: 0 }} />);
    fireEvent.mouseEnter(document.querySelector<HTMLElement>("[data-date='2026-01-08']")!);
    expect(onDayHover).toHaveBeenLastCalledWith("2026-01-08");
    fireEvent.mouseLeave(document.querySelector(".ax-calendar__grid")!);
    expect(onDayHover).toHaveBeenLastCalledWith(null);
  });
});
