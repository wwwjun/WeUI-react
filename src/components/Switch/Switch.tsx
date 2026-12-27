import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cx } from "../../utils";

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "prefix" | "size"> {
  /** 可见的标签文字（规范要求开关必须有可见标签） */
  children: ReactNode;
  /** 轨道内「开」的文字；与 offText 成对使用，轨道宽度自适应较长一侧 */
  onText?: string;
  /** 轨道内「关」的文字；与 onText 成对使用 */
  offText?: string;
}

/**
 * Switch · 原生 checkbox + role="switch"，因此空格键切换、label 关联都是原生行为；
 * 滑钮位置是状态的第二信号，不只靠颜色。
 * 带文字时轨道为真实 DOM（grid 叠放两段文字），宽度自动适应较长一侧，不再需要固定宽配置。
 */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  { children, onText, offText, className, ...rest },
  ref,
) {
  const hasText = onText !== undefined || offText !== undefined;
  return (
    <label className={cx("ax-switch", className)}>
      <input {...rest} ref={ref} type="checkbox" role="switch" className="ax-switch__input" />
      <span className={cx("ax-switch__track", hasText && "ax-switch__track--text")} aria-hidden="true">
        {hasText ? (
          <>
            <span className="ax-switch__text ax-switch__text--on">{onText}</span>
            <span className="ax-switch__text ax-switch__text--off">{offText}</span>
          </>
        ) : null}
        <span className="ax-switch__knob" />
      </span>
      <span className="ax-switch__label">{children}</span>
    </label>
  );
});

Switch.displayName = "Switch";
