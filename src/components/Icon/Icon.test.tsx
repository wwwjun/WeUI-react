import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Icon, PATHS } from "./Icon";
import type { IconName } from "./Icon";

describe("Icon", () => {
  it("穷举全部图标名：都产出合法 svg 且绘制指令非空，无告警", () => {
    const names = Object.keys(PATHS) as IconName[];
    expect(names.length).toBeGreaterThan(30);
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const consoleWarnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    for (const name of names) {
      const { container, unmount } = render(<Icon name={name} />);
      const svg = container.querySelector("svg.ax-icon")!;
      expect(svg, name).toBeTruthy();
      expect(svg.querySelector("path, circle"), name).toBeTruthy();
      expect(svg).toHaveAttribute("viewBox", "0 0 24 24");
      unmount();
    }
    expect(consoleSpy).not.toHaveBeenCalled();
    expect(consoleWarnSpy).not.toHaveBeenCalled();
    vi.restoreAllMocks();
  });

  it("默认对辅助技术隐藏：aria-hidden=true 且无 role", () => {
    render(<Icon name="check" />);
    const svg = document.querySelector("svg.ax-icon")!;
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg.getAttribute("role")).toBeNull();
  });

  it("传 aria-label / aria-labelledby 时成为 role=img 且带名称", () => {
    const first = render(<Icon name="search" aria-label="搜索" />);
    expect(screen.getByRole("img", { name: "搜索" })).toBeInTheDocument();
    first.unmount();
    render(<Icon name="close" aria-labelledby="icon-title" />);
    const labelled = screen.getByRole("img");
    expect(labelled).not.toHaveAttribute("aria-hidden");
  });

  it("每个绘制指令渲染一条 path（vector-effect 1px 描边），F 前缀渲染实心圆点", () => {
    const { container } = render(<Icon name="close" />);
    const paths = container.querySelectorAll("svg.ax-icon path");
    expect(paths).toHaveLength(PATHS.close.length);
    for (const p of paths) expect(p.getAttribute("vector-effect")).toBe("non-scaling-stroke");
    const { container: c2 } = render(<Icon name="more" />);
    const dots = c2.querySelectorAll("svg.ax-icon circle");
    expect(dots).toHaveLength(PATHS.more.filter((d) => d.startsWith("F")).length);
    for (const dot of dots) {
      expect(dot.getAttribute("fill")).toBe("currentColor");
      expect(dot.getAttribute("stroke")).toBe("none");
    }
  });

  it("三档尺寸对应三个修饰类", () => {
    const { container } = render(<Icon name="check" size="sm" />);
    expect(container.querySelector("svg.ax-icon")).toHaveClass("ax-icon--sm");
    container.remove();
    const { container: c2 } = render(<Icon name="check" size="lg" />);
    expect(c2.querySelector("svg.ax-icon")).toHaveClass("ax-icon--lg");
  });
});
