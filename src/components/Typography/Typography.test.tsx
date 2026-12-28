import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Code, Mark, Paragraph, Text, Title } from "./Typography";

describe("Title", () => {
  it.each([1, 2, 3, 4] as const)("渲染 h%d 标签并带对应级次类", (level) => {
    render(<Title level={level}>宋人雅集</Title>);
    const el = screen.getByText("宋人雅集");
    expect(el.tagName.toLowerCase()).toBe(`h${level}`);
    expect(el).toHaveClass("ax-title", `ax-title--${level}`);
  });

  it("默认 level 1；ellipsis 时加单行截断类", () => {
    render(<Title ellipsis>长标题会被截断</Title>);
    const el = screen.getByText("长标题会被截断");
    expect(el.tagName.toLowerCase()).toBe("h1");
    expect(el).toHaveClass("ax-typography--ellipsis");
  });
});

describe("Text", () => {
  it("字号默认 md 不加修饰类，xs / sm 加对应类", () => {
    render(
      <div>
        <Text>默认</Text>
        <Text size="xs">小字</Text>
        <Text size="sm">说明</Text>
      </div>,
    );
    const [d, xs, sm] = screen.getAllByText(/默认|小字|说明/);
    expect(d).toHaveClass("ax-text");
    expect(d).not.toHaveClass("ax-text--md");
    expect(xs).toHaveClass("ax-text--xs");
    expect(sm).toHaveClass("ax-text--sm");
  });

  it.each([
    ["muted", "ax-typography--muted"],
    ["warning", "ax-typography--warning"],
    ["danger", "ax-typography--danger"],
    ["success", "ax-typography--success"],
  ] as const)("语义色 %s 映射到对应类", (type, cls) => {
    render(<Text type={type}>警示文字</Text>);
    expect(screen.getByText("警示文字")).toHaveClass(cls);
  });

  it("strong / underline / delete / mark 组合映射到修饰类", () => {
    render(
      <Text strong underline delete mark>
        组合
      </Text>,
    );
    const el = screen.getByText("组合");
    expect(el).toHaveClass(
      "ax-typography--strong",
      "ax-typography--underline",
      "ax-typography--delete",
      "ax-typography--mark",
    );
  });

  it("code 时渲染行内 code 元素", () => {
    render(<Text code>npm run dev</Text>);
    const code = screen.getByText("npm run dev");
    expect(code.tagName.toLowerCase()).toBe("code");
    expect(code).toHaveClass("ax-typography__code");
  });
});

describe("Text 复制按钮", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("copyable 时渲染复制按钮，点击写剪贴板并反馈「已复制」", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
    render(<Text copyable>溪山行旅</Text>);
    const btn = screen.getByRole("button", { name: "复制" });
    await userEvent.click(btn);
    expect(writeText).toHaveBeenCalledWith("溪山行旅");
    expect(screen.getByRole("button", { name: "已复制" })).toBeInTheDocument();
  });

  it("copyable={{ text }} 时复制指定内容而非 children", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
    render(
      <Text copyable={{ text: "npm install @weui-skill/react" }}>
        安装命令
      </Text>,
    );
    await userEvent.click(screen.getByRole("button", { name: "复制" }));
    expect(writeText).toHaveBeenCalledWith("npm install @weui-skill/react");
  });

  it("非字符串 children 且未指定 text 时不渲染复制按钮", () => {
    render(
      <Text copyable>
        <span>节点</span>
      </Text>,
    );
    expect(screen.queryByRole("button", { name: "复制" })).toBeNull();
  });

  it("连点复制时重置反馈计时：2 秒内第二次点击后仍显示「已复制」", async () => {
    vi.useFakeTimers();
    try {
      const writeText = vi.fn().mockResolvedValue(undefined);
      vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
      render(<Text copyable>溪山行旅</Text>);
      const btn = screen.getByRole("button", { name: "复制" });
      // 第一次点击：显示「已复制」，计时 2s
      await act(async () => {
        btn.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        await Promise.resolve();
      });
      expect(screen.getByRole("button", { name: "已复制" })).toBeInTheDocument();
      // 1.5s 后再点：旧计时器应被重置，再过 0.6s（距首次点击 2.1s）仍是「已复制」
      act(() => vi.advanceTimersByTime(1500));
      await act(async () => {
        btn.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        await Promise.resolve();
      });
      act(() => vi.advanceTimersByTime(600));
      expect(screen.getByRole("button", { name: "已复制" })).toBeInTheDocument();
      // 距第二次点击 2s 后回落
      act(() => vi.advanceTimersByTime(1500));
      expect(screen.getByRole("button", { name: "复制" })).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("Paragraph", () => {
  it("渲染 p 元素，默认 sm 不加修饰类，可切 xs / md", () => {
    render(
      <div>
        <Paragraph>正文</Paragraph>
        <Paragraph size="xs">辅助</Paragraph>
        <Paragraph size="md">大正文</Paragraph>
      </div>,
    );
    const [p, xs, md] = screen.getAllByText(/正文|辅助|大正文/);
    expect(p.tagName.toLowerCase()).toBe("p");
    expect(p).toHaveClass("ax-paragraph");
    expect(p).not.toHaveClass("ax-paragraph--sm");
    expect(xs).toHaveClass("ax-paragraph--xs");
    expect(md).toHaveClass("ax-paragraph--md");
  });

  it("ellipsis 时加单行截断类", () => {
    render(<Paragraph ellipsis>一行省略</Paragraph>);
    expect(screen.getByText("一行省略")).toHaveClass("ax-typography--ellipsis");
  });

  it("copyable 时复制段落文本", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
    render(<Paragraph copyable>可复制的段落</Paragraph>);
    await userEvent.click(screen.getByRole("button", { name: "复制" }));
    expect(writeText).toHaveBeenCalledWith("可复制的段落");
  });
});

describe("Code / Mark", () => {
  it("Code 渲染行内 code 元素", () => {
    render(<Code>token</Code>);
    const el = screen.getByText("token");
    expect(el.tagName.toLowerCase()).toBe("code");
    expect(el).toHaveClass("ax-typography__code");
  });

  it("Mark 渲染 mark 元素并带标记类", () => {
    render(<Mark>标记</Mark>);
    const el = screen.getByText("标记");
    expect(el.tagName.toLowerCase()).toBe("mark");
    expect(el).toHaveClass("ax-typography--mark");
  });
});
