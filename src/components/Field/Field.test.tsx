import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Field, useFieldA11y } from "./Field";

/** 单实例夹具：真实走 useFieldA11y 生成 ids；ids 暴露到 data 属性供断言联动 */
function Host({ htmlFor = "f-name", error, helperText }: { htmlFor?: string; error?: string; helperText?: string }) {
  const ids = useFieldA11y({ error, helperText, over: false });
  return (
    <div data-error-id={ids.errorId} data-helper-id={ids.helperId}>
      <Field htmlFor={htmlFor} ids={ids} label="用户名" required error={error} helperText={helperText}>
        <input id={htmlFor} />
      </Field>
    </div>
  );
}

/** 多实例夹具：同一组件内两次 useFieldA11y */
function DualHost() {
  const a = useFieldA11y({ error: "必填", over: false });
  const b = useFieldA11y({ helperText: "提示", over: false });
  return (
    <>
      <Field htmlFor="in-a" ids={a} label="名称A" error="必填">
        <input id="in-a" />
      </Field>
      <Field htmlFor="in-b" ids={b} label="名称B" helperText="提示B">
        <input id="in-b" />
      </Field>
    </>
  );
}

describe("Field", () => {
  it("标签关联：label for 等于控件 id，label 文本渲染必填星号装饰", () => {
    render(<Host />);
    const label = document.querySelector("label.ax-field__label")!;
    expect(label).toHaveAttribute("for", "f-name");
    expect(label).toHaveTextContent("用户名");
    expect(screen.getByLabelText("用户名", { exact: false })).toBe(document.getElementById("f-name"));
    expect(label.querySelector(".ax-field__required")).toHaveAttribute("aria-hidden", "true");
  });

  it("error：错误文案可见带 danger 类，文案节点 id 即 ids.errorId", () => {
    render(<Host error="用户名不能为空" />);
    const message = screen.getByText("用户名不能为空");
    expect(message).toHaveClass("ax-field__message--error");
    expect(message).toHaveAttribute("id", document.querySelector("[data-error-id]")!.getAttribute("data-error-id"));
  });

  it("error 与 helperText 并传时 error 替换 helperText，不并存", () => {
    const { unmount } = render(<Host error="不能为空" helperText="最多 20 字" />);
    expect(screen.getByText("不能为空")).toBeInTheDocument();
    expect(screen.queryByText("最多 20 字")).toBeNull();
    unmount();
    render(<Host helperText="最多 20 字" />);
    expect(screen.getByText("最多 20 字")).toHaveClass("ax-field__message");
    expect(document.querySelector(".ax-field__message--error")).toBeNull();
  });

  it("count：超限转 is-over，计数 id 独立", () => {
    function CountHost() {
      const ids = useFieldA11y({ over: true });
      return (
        <Field htmlFor="f-c" ids={ids} label="简介" count={{ value: 21, max: 20 }}>
          <input id="f-c" />
        </Field>
      );
    }
    render(<CountHost />);
    const count = document.querySelector(".ax-field__count")!;
    expect(count).toHaveTextContent("21 / 20");
    expect(count).toHaveClass("is-over");
    expect(count.id).toBeTruthy();
  });

  it("多实例隔离：两个 Field 的 helper/error/count id 互不相同，htmlFor 各自指向正确控件", () => {
    render(<DualHost />);
    const fieldA = screen.getByText("名称A").closest(".ax-field")!;
    const fieldB = screen.getByText("名称B").closest(".ax-field")!;
    expect(fieldA.querySelector("label")).toHaveAttribute("for", "in-a");
    expect(fieldB.querySelector("label")).toHaveAttribute("for", "in-b");
    const errorA = fieldA.querySelector(".ax-field__message--error")!;
    const helperB = fieldB.querySelector(".ax-field__message:not(.ax-field__message--error)")!;
    expect(errorA.id).not.toBe(helperB.id);
    expect(errorA.id).toBeTruthy();
    expect(helperB.id).toBeTruthy();
  });
});
