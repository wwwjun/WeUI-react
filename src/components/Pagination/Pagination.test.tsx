import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Pagination } from "./Pagination";

describe("Pagination", () => {
  it("渲染总数、上一页 / 下一页与页码组", () => {
    render(<Pagination total={50} />);
    expect(screen.getByText("共 50 条")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "分页" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "上一页" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "下一页" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "1", current: "page" })).toBeInTheDocument();
  });

  it("非受控点击翻页并回调 onChange", async () => {
    const onChange = vi.fn();
    render(<Pagination total={50} onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "2" }));
    expect(onChange).toHaveBeenCalledWith(2, 10);
    expect(screen.getByRole("button", { name: "2", current: "page" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "下一页" }));
    expect(onChange).toHaveBeenLastCalledWith(3, 10);
    await userEvent.click(screen.getByRole("button", { name: "上一页" }));
    expect(onChange).toHaveBeenLastCalledWith(2, 10);
  });

  it("受控 current 不自行切换，只回调", async () => {
    const onChange = vi.fn();
    render(<Pagination total={50} current={1} onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "2" }));
    expect(screen.getByRole("button", { name: "1", current: "page" })).toBeInTheDocument();
    expect(onChange).toHaveBeenCalledWith(2, 10);
  });

  it("不超过 7 页时不折叠", () => {
    render(<Pagination total={70} />);
    expect(document.querySelectorAll(".ax-pagination__page").length).toBe(7);
    expect(document.querySelector(".ax-pagination__ellipsis")).toBeNull();
  });

  it("超过 7 页折叠为 首页 + … + 当前附近 + 末页，可点省略号附近的页码", () => {
    render(<Pagination total={100} current={5} />);
    const pages = Array.from(document.querySelectorAll(".ax-pagination__page")).map((el) => el.textContent);
    expect(pages).toEqual(["1", "3", "4", "5", "6", "7", "10"]);
    expect(document.querySelectorAll(".ax-pagination__ellipsis").length).toBe(2);
  });

  it("省略号可点：前 / 后跳 ellipsisStep（默认 5）页，步长 0 时为纯文本", async () => {
    const onChange = vi.fn();
    const { rerender } = render(<Pagination total={200} current={8} onChange={onChange} />);
    const jumpable = document.querySelectorAll(".ax-pagination__ellipsis--jump");
    expect(jumpable.length).toBe(2);
    await userEvent.click(jumpable[0]!);
    expect(onChange).toHaveBeenLastCalledWith(3, 10);
    await userEvent.click(jumpable[1]!);
    expect(onChange).toHaveBeenLastCalledWith(13, 10);
    // 当前页附近不足步长时省略号退化为不可点文本
    rerender(<Pagination total={200} current={2} onChange={onChange} />);
    expect(document.querySelectorAll(".ax-pagination__ellipsis--jump").length).toBeLessThan(2);
    // 只有一个省略号且在当前页右侧（1-5 + … + 20）时仍可点、方向为右
    rerender(<Pagination total={200} current={3} onChange={onChange} />);
    const single = document.querySelector(".ax-pagination__ellipsis--jump");
    expect(single).not.toBeNull();
    expect(single!.getAttribute("aria-label")).toBe("向后 5 页");
    // ellipsisStep=0：全部退化为纯文本
    rerender(<Pagination total={200} current={8} ellipsisStep={0} />);
    expect(document.querySelectorAll(".ax-pagination__ellipsis--jump").length).toBe(0);
  });

  it("hideOnSinglePage：单页隐藏", () => {
    const { rerender } = render(<Pagination total={5} hideOnSinglePage />);
    expect(screen.queryByRole("navigation")).toBeNull();
    rerender(<Pagination total={50} hideOnSinglePage />);
    expect(screen.getByRole("navigation", { name: "分页" })).toBeInTheDocument();
  });

  it("showTotal：自定义总数文案并给出当前范围", () => {
    render(
      <Pagination total={86} current={9} showTotal={(t, range) => `第 ${range[0]}-${range[1]} 条 / 共 ${t} 条`} />,
    );
    expect(screen.getByText("第 81-86 条 / 共 86 条")).toBeInTheDocument();
  });

  it("每页条数切换（Dropdown）：当前项带勾选，切换后总页数变化并回到第 1 页", async () => {
    const onChange = vi.fn();
    render(<Pagination total={168} onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "每页条数" }));
    expect(screen.getByRole("menuitem", { name: "10 条/页" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("menuitem", { name: "50 条/页" }));
    expect(onChange).toHaveBeenCalledWith(1, 50);
    expect(screen.getByText("共 168 条")).toBeInTheDocument();
    // 关闭后触发器文案更新
    expect(screen.getByRole("button", { name: "每页条数" })).toHaveTextContent("50 条/页");
  });

  it("跳转输入回车跳页并夹取范围", async () => {
    const onChange = vi.fn();
    render(<Pagination total={50} onChange={onChange} />);
    const jump = screen.getByRole("spinbutton", { name: "跳转到指定页" });
    await userEvent.type(jump, "3{Enter}");
    expect(onChange).toHaveBeenLastCalledWith(3, 10);
    await userEvent.type(jump, "99{Enter}");
    expect(onChange).toHaveBeenLastCalledWith(5, 10);
  });

  it("showJump=false 时不渲染跳转输入", () => {
    render(<Pagination total={50} showJump={false} />);
    expect(screen.queryByRole("spinbutton")).toBeNull();
  });
});
