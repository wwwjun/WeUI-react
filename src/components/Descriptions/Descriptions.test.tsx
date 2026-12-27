import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Descriptions } from "./Descriptions";

const items = [
  { key: "1", label: "作者", value: "范宽" },
  { key: "2", label: "年代", value: "北宋" },
  { key: "3", label: "材质", value: "绢本水墨" },
];

describe("Descriptions", () => {
  it("渲染 dl / dt / dd 键值对", () => {
    render(<Descriptions items={items} />);
    expect(screen.getByText("作者").tagName.toLowerCase()).toBe("dt");
    expect(screen.getByText("范宽").tagName.toLowerCase()).toBe("dd");
    expect(screen.getAllByRole("term").length).toBe(3);
    expect(document.querySelectorAll(".ax-descriptions__cell").length).toBe(3);
  });

  it("标签 muted 节点、值节点类名", () => {
    render(<Descriptions items={items} />);
    expect(screen.getByText("作者")).toHaveClass("ax-descriptions__label");
    expect(screen.getByText("范宽")).toHaveClass("ax-descriptions__value");
  });

  it("column 默认 3，可通过 style 变量下传", () => {
    const { container } = render(<Descriptions items={items} />);
    const list = container.querySelector(".ax-descriptions__list") as HTMLElement;
    expect(list.style.getPropertyValue("--desc-cols")).toBe("3");
  });

  it("column 自定义并影响 span 截断", () => {
    const { container } = render(
      <Descriptions column={2} items={[...items, { key: "4", label: "题跋", value: "乾隆", span: 5 }]} />,
    );
    const list = container.querySelector(".ax-descriptions__list") as HTMLElement;
    expect(list.style.getPropertyValue("--desc-cols")).toBe("2");
    // span 5 截断为 2
    const cells = [...container.querySelectorAll<HTMLElement>(".ax-descriptions__cell")];
    const last = cells[cells.length - 1];
    expect(last.style.getPropertyValue("--desc-span")).toBe("2");
  });

  it("bordered 下 span 跨列且短行补占位格", () => {
    const { container } = render(
      <Descriptions bordered column={3} items={[{ key: "1", label: "作者", value: "范宽", span: 2 }, { key: "2", label: "年代", value: "北宋" }, { key: "3", label: "材质", value: "绢本" }]} />,
    );
    const cells = [...container.querySelectorAll(".ax-descriptions__cell")];
    // 第一行 span2 + span1 = 3 列；第二行 1 项 + 占位 2 格
    expect(cells.length).toBe(4);
    expect(cells[3]).toHaveClass("ax-descriptions__cell--fill");
    expect((cells[3] as HTMLElement).style.getPropertyValue("--desc-span")).toBe("2");
    // 末行去底线、行末去右线
    expect(cells[2]).toHaveClass("ax-descriptions__cell--last-row");
    expect(cells[3]).toHaveClass("ax-descriptions__cell--last-row");
    expect(cells[0]).not.toHaveClass("ax-descriptions__cell--last-col");
    expect(cells[1]).toHaveClass("ax-descriptions__cell--last-col");
  });

  it("bordered 变体加外框修饰类且不显示冒号", () => {
    const { container } = render(<Descriptions items={items} bordered colon />);
    expect(container.querySelector(".ax-descriptions")).toHaveClass("ax-descriptions--bordered");
    expect(screen.queryByText("作者：")).not.toBeInTheDocument();
  });

  it("colon 追加全角冒号（非 bordered）", () => {
    render(<Descriptions items={items} colon />);
    expect(screen.getByText("作者：")).toBeInTheDocument();
  });

  it("layout vertical 加修饰类", () => {
    const { container } = render(<Descriptions items={items} layout="vertical" />);
    expect(container.querySelector(".ax-descriptions")).toHaveClass("ax-descriptions--vertical");
  });

  it("size sm 加密度修饰类", () => {
    const { container } = render(<Descriptions items={items} bordered size="sm" />);
    expect(container.querySelector(".ax-descriptions")).toHaveClass("ax-descriptions--sm");
  });

  it("渲染标题与 extra", () => {
    render(<Descriptions items={items} title="作品信息" extra={<span>导出</span>} />);
    expect(screen.getByText("作品信息")).toHaveClass("ax-descriptions__title");
    expect(screen.getByText("导出").closest(".ax-descriptions__extra")).not.toBeNull();
  });

  it("labelStyle / contentStyle 下传到键值节点", () => {
    render(<Descriptions items={items} labelStyle={{ color: "red" }} contentStyle={{ color: "blue" }} />);
    expect(screen.getByText("作者")).toHaveStyle({ color: "rgb(255, 0, 0)" });
    expect(screen.getByText("范宽")).toHaveStyle({ color: "rgb(0, 0, 255)" });
  });
});
