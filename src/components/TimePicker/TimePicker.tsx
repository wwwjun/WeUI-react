import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { cx } from "../../utils";
import { Icon } from "../Icon/Icon";
import { Floating } from "../_floating";
import { useControllableState } from "../_hooks";
import { buildTimeColumns, normalizeTime, timeParts } from "@weui-skill/core";

export interface TimePickerProps {
  /** 「HH:mm」格式；缺省为非受控 */
  value?: string;
  defaultValue?: string;
  /** (next, prev) 双参数 */
  onChange?: (time: string, prev: string) => void;
  /** 分钟间隔（1 / 5 / 15 等），默认 1 */
  minuteStep?: number;
  disabled?: boolean;
  placeholder?: string;
  id?: string;
  className?: string;
}

/**
 * TimePicker：手输 + 自绘双列面板（时 / 分，2px 圆角、1px 边）。
 * 选中 = action 文字 + 左侧 1px 竖线；列内上下键漫游、Enter 提交手输、Esc 关闭。
 */
export function TimePicker(props: TimePickerProps) {
  const {
    value: valueProp,
    defaultValue,
    onChange,
    minuteStep = 1,
    disabled = false,
    placeholder = "HH:mm",
    id,
    className,
  } = props;
  const uid = useId();
  const [value, setValue] = useControllableState(valueProp, defaultValue ?? "", onChange);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const draftRef = useRef(draft);
  draftRef.current = draft;
  const inputRef = useRef<HTMLInputElement | null>(null);
  // 最近一次 commit 的值：区分「内部 commit」（value 随之变化，草稿已同步）与
  // 「受控父级未采纳提交」（value 未变，草稿需拉回受控值）
  const committedRef = useRef<string | null>(null);

  // render 阶段派生草稿（React 官方 derived state 模式）：
  // a) value 变化（受控父级回写 / 非受控内部 commit）→ 草稿跟随；
  // b) 受控且 commit 后 value 未变（父级未采纳）→ 拉回受控值，保证显示与受控语义一致
  const [prevValue, setPrevValue] = useState(value);
  if (value !== prevValue) {
    setPrevValue(value);
    committedRef.current = null;
    setDraft(value);
  } else if (valueProp !== undefined && committedRef.current !== null && draft !== value) {
    committedRef.current = null;
    setDraft(value);
  }

  const { hours, minutes } = buildTimeColumns(minuteStep);
  const { hour, minute } = timeParts(value);

  // 面板打开时把选中项滚到可视区（jsdom 无 scrollIntoView，跳过）
  const panelRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!open) return;
    const selected = panelRef.current?.querySelector<HTMLElement>("[aria-selected='true']");
    selected?.scrollIntoView?.({ block: "nearest" });
  }, [open, value]);

  const commit = (next: string) => {
    committedRef.current = next;
    setValue(next);
    setDraft(next);
  };

  const commitDraft = () => {
    const parsed = normalizeTime(draftRef.current);
    if (parsed) commit(parsed);
  };

  const handleInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      commitDraft();
      setOpen(false);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  };

  const pick = (kind: "hour" | "minute", cell: string) => {
    commit(kind === "hour" ? `${cell}:${minute}` : `${hour}:${cell}`);
  };

  // 列内上下键漫游：沿当前列循环移动
  const roving = (event: ReactKeyboardEvent<HTMLElement>, kind: "hour" | "minute") => {
    if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    const cells = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>(`[role='option'][data-kind='${kind}']`),
    );
    if (!cells.length) return;
    const from = cells.indexOf(document.activeElement as HTMLElement);
    const fallback = Math.max(
      cells.findIndex((cell) => cell.getAttribute("aria-selected") === "true"),
      0,
    );
    let next: number;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = cells.length - 1;
    else {
      const base = from === -1 ? fallback : from;
      next = event.key === "ArrowDown" ? base + 1 : base - 1;
      if (next < 0) next = cells.length - 1;
      else if (next > cells.length - 1) next = 0;
    }
    event.preventDefault();
    cells[next].focus();
  };

  const renderColumn = (kind: "hour" | "minute", cells: string[], current: string, label: string) => {
    const selected = cells.includes(current) ? current : null;
    return (
      <div className="ax-timepicker__col" role="group" aria-label={label}>
        <div className="ax-timepicker__col-title" aria-hidden="true">
          {label}
        </div>
        <div
          role="listbox"
          id={`ax-timepicker-${uid}-${kind}`}
          aria-label={label}
          className="ax-timepicker__cells"
          onKeyDown={(event) => roving(event, kind)}
        >
          {cells.map((cell) => {
            const isSelected = cell === selected;
            return (
              <button
                key={cell}
                type="button"
                role="option"
                aria-selected={isSelected}
                tabIndex={isSelected ? 0 : -1}
                data-kind={kind}
                className={cx("ax-timepicker__cell", { "ax-timepicker__cell--selected": isSelected })}
                onClick={() => pick(kind, cell)}
              >
                {cell}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <span className={cx("ax-timepicker", className)}>
      <input
        ref={inputRef}
        id={id}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-autocomplete="none"
        className="ax-timepicker__input"
        placeholder={placeholder}
        disabled={disabled}
        value={draft}
        onChange={(event) => {
          setDraft(event.currentTarget.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onKeyDown={handleInputKeyDown}
      />
      <Floating
        open={open}
        anchorRef={inputRef}
        placement="bottom-start"
        layer="dropdown"
        returnFocus={false}
        onClose={() => setOpen(false)}
        className="ax-timepicker__panel"
      >
        <div ref={panelRef} className="ax-timepicker__cols">
          {renderColumn("hour", hours, hour, "时")}
          {renderColumn("minute", minutes, minute, "分")}
        </div>
      </Floating>
      <span aria-hidden="true" className="ax-timepicker__icon">
        <Icon name="clock" size="sm" />
      </span>
    </span>
  );
}
