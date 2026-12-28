import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Menu, type MenuEntry } from "./Menu";

const items: MenuEntry[] = [
  {
    type: "group",
    key: "g1",
    label: "画卷",
    children: [
      { key: "shan", label: "山水" },
      { key: "hua", label: "花鸟" },
      {
        key: "album",
        label: "册页",
        children: [
          { key: "album-a", label: "十二开" },
          { key: "album-b", label: "十六开" },
        ],
      },
    ],
  },
  { type: "divider", key: "d1" },
  { key: "settings", label: "装裱设置" },
  { key: "logout", label: "退出登录", danger: true },
];

describe("Menu", () => {
  it("vertical 就地渲染：分组标题、分隔线、danger 类", () => {
    const { container } = render(<Menu items={items} />);
    const menu = screen.getByRole("menu");
    expect(menu).toHaveClass("ax-menu--vertical");
    expect(menu.getAttribute("aria-orientation")).toBe("vertical");
    expect(screen.getByText("画卷")).toHaveClass("ax-menu__group-title");
    expect(container.querySelector('[role="separator"]')).not.toBeNull();
    expect(screen.getByRole("menuitem", { name: "装裱设置" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "退出登录" })).toHaveClass("ax-menu__item--danger");
  });

  it("选中信号：selected 类 + onSelectedChange / onSelect", async () => {
    const onSelectedChange = vi.fn();
    const onSelect = vi.fn();
    render(<Menu items={items} defaultSelectedKey="shan" onSelectedChange={onSelectedChange} onSelect={onSelect} />);
    const item = screen.getByRole("menuitem", { name: "山水" });
    expect(item).toHaveClass("ax-menu__item--selected");
    await userEvent.click(screen.getByRole("menuitem", { name: "花鸟" }));
    expect(onSelectedChange).toHaveBeenLastCalledWith("hua");
    expect(onSelect).toHaveBeenLastCalledWith("hua");
  });

  it("disabled 项点击不触发 onSelect", async () => {
    const onSelect = vi.fn();
    render(<Menu items={[{ key: "a", label: "可用" }, { key: "b", label: "禁用", disabled: true }]} onSelect={onSelect} />);
    await userEvent.click(screen.getByRole("menuitem", { name: "禁用" }));
    expect(onSelect).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("menuitem", { name: "可用" }));
    expect(onSelect).toHaveBeenCalledWith("a");
  });

  it("vertical 子级：点击弹出子面板，子项可选中", async () => {
    const onSelect = vi.fn();
    render(<Menu items={items} onSelect={onSelect} />);
    const parent = screen.getByRole("menuitem", { name: /册页/ });
    expect(parent.getAttribute("aria-haspopup")).toBe("menu");
    expect(parent.querySelector(".ax-menu__arrow")).not.toBeNull();
    await userEvent.click(parent);
    // 子面板 portal 到 body
    const panel = document.querySelector(".ax-menu__panel--sub");
    expect(panel).not.toBeNull();
    await userEvent.click(panel!.querySelector(".ax-menu__item")!);
    expect(onSelect).toHaveBeenCalledWith("album-a");
    // 选中叶子项后弹出子面板收起
    expect(document.querySelector(".ax-menu__panel--sub")).toBeNull();
    expect(screen.getByRole("menuitem", { name: /册页/ }).getAttribute("aria-expanded")).toBe("false");
  });

  it("选中子项时父级获得激活样式", async () => {
    const onSelect = vi.fn();
    render(<Menu items={items} onSelect={onSelect} />);
    const parent = screen.getByRole("menuitem", { name: /册页/ });
    expect(parent).not.toHaveClass("ax-menu__item--active");
    await userEvent.click(parent);
    await userEvent.click(document.querySelector(".ax-menu__panel--sub .ax-menu__item")!);
    // 选中 album-a 后父级「册页」亮激活态
    expect(screen.getByRole("menuitem", { name: /册页/ })).toHaveClass("ax-menu__item--active");
    // 改选其他项后父级激活态消失
    await userEvent.click(screen.getByRole("menuitem", { name: "装裱设置" }));
    expect(screen.getByRole("menuitem", { name: /册页/ })).not.toHaveClass("ax-menu__item--active");
  });

  it("悬停父级打开子面板，移入面板不闪关", async () => {
    render(<Menu items={items} />);
    const parent = screen.getByRole("menuitem", { name: /册页/ });
    // 悬停即打开
    fireEvent.mouseEnter(parent);
    expect(document.querySelector(".ax-menu__panel--sub")).not.toBeNull();
    // 移入面板（面板悬停取消延迟关闭）
    fireEvent.mouseLeave(parent);
    fireEvent.mouseEnter(document.querySelector(".ax-menu__panel--sub")!);
    // 计时器被取消，面板保持打开
    await new Promise((r) => setTimeout(r, 200));
    expect(document.querySelector(".ax-menu__panel--sub")).not.toBeNull();
  });

  it("inline 模式：子级行内展开，不弹面板", async () => {
    const onSelect = vi.fn();
    const { container } = render(<Menu items={items} mode="inline" onSelect={onSelect} />);
    expect(screen.getByRole("menu")).toHaveClass("ax-menu--inline");
    const parent = screen.getByRole("menuitem", { name: /册页/ });
    expect(parent.getAttribute("aria-haspopup")).toBeNull();
    expect(parent.getAttribute("aria-expanded")).toBe("false");
    await userEvent.click(parent);
    expect(parent.getAttribute("aria-expanded")).toBe("true");
    const child = screen.getByRole("menuitem", { name: "十二开" });
    expect(container.contains(child)).toBe(true);
    expect(document.querySelector(".ax-menu__panel--sub")).toBeNull();
    await userEvent.click(child);
    expect(onSelect).toHaveBeenCalledWith("album-a");
  });

  it("horizontal 模式：横排 + 子级下弹", async () => {
    render(<Menu items={items} mode="horizontal" />);
    const menu = screen.getByRole("menu");
    expect(menu).toHaveClass("ax-menu--horizontal");
    expect(menu.getAttribute("aria-orientation")).toBe("horizontal");
    const parent = screen.getByRole("menuitem", { name: /册页/ });
    await userEvent.click(parent);
    expect(document.querySelector(".ax-menu__panel--sub")).not.toBeNull();
  });

  it("compact 紧凑模式加修饰类", () => {
    render(<Menu items={items} compact />);
    expect(screen.getByRole("menu")).toHaveClass("ax-menu--compact");
  });
});
