import { useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { cx } from "../../utils";
import { Icon } from "../Icon/Icon";
import { Floating } from "../_floating";
import { Calendar, type CalendarProps, type CalendarView } from "../Calendar/Calendar";
import { addMonths, parseDate } from "../_date";

export interface DateRangePickerProps {
  /** 选中的区间 [start, end]（yyyy-mm-dd） */
  value?: [string, string];
  defaultValue?: [string, string];
  /** 区间确认回调；allowClear 清空时回调 null */
  onChange?: (range: [string, string] | null) => void;
  /** 返回 true 的日期禁用（可读、不可选），透传给面板 Calendar */
  disabledDate?: CalendarProps["disabledDate"];
  /** 有值时悬停显示清空按钮 */
  allowClear?: boolean;
  disabled?: boolean;
  /** 占位文字；传 [起, 止] 时以分隔符拼接 */
  placeholder?: [string, string] | string;
  /** 起止分隔符，默认 "~" */
  separator?: string;
  id?: string;
  className?: string;
}

type Phase = "start" | "end";

/**
 * DateRangePicker：单输入框（start ~ end）+ 双面板月历（联动翻月）。
 * 第一次选起点、第二次选终点（终点早于起点则重新开始）；选终点期间悬停预览区间；
 * 输入框可手输两个日期，Enter 确认。
 */
export function DateRangePicker(props: DateRangePickerProps) {
  const {
    value: valueProp,
    defaultValue,
    onChange,
    disabledDate,
    allowClear = false,
    disabled = false,
    placeholder,
    separator = "~",
    id,
    className,
  } = props;
  const sepText = separator || "~";
  const placeholderText = Array.isArray(placeholder) ? placeholder.join(` ${sepText} `) : (placeholder ?? `开始日期 ${sepText} 结束日期`);

  const wrapperRef = useRef<HTMLSpanElement | null>(null);
  const [inner, setInner] = useState<[string, string] | undefined>(defaultValue);
  const [open, setOpen] = useState(false);
  const [draftStart, setDraftStart] = useState("");
  /** 手输中的完整文本（含分隔符） */
  const [draft, setDraft] = useState("");
  const [phase, setPhase] = useState<Phase>("start");
  const [preview, setPreview] = useState<string | null>(null);
  const [view, setView] = useState<CalendarView | undefined>(undefined);

  const committed = valueProp !== undefined ? valueProp : inner;
  // 选择中显示 draftStart；否则显示受控 / 内部值
  const start = draftStart || committed?.[0] || "";
  const end = committed?.[1] || "";

  const setRange = (range: [string, string] | null) => {
    if (valueProp === undefined) setInner(range ?? undefined);
    onChange?.(range);
  };

  const openPanel = () => {
    if (open) return;
    const base = parseDate(start) ?? parseDate(end) ?? new Date();
    setView({ year: base.getFullYear(), month: base.getMonth() });
    setPhase(end && !start ? "end" : "start");
    setPreview(null);
    setOpen(true);
  };

  const pick = (iso: string) => {
    if (disabledDate?.(parseDate(iso)!)) return;
    if (phase === "start") {
      setDraftStart(iso);
      setPhase("end");
      return;
    }
    // 终点早于起点：重新开始
    if (start && iso < start) {
      setDraftStart(iso);
      setPhase("end");
      return;
    }
    setRange([start, iso]);
    setDraftStart("");
    setOpen(false);
  };

  // 选择中：起点 + 悬停预览（预览早于起点时反向）；已选定：完整区间
  const displayRange: [string, string] | null =
    phase === "end" && start
      ? preview
        ? start <= preview
          ? [start, preview]
          : [preview, start]
        : [start, start]
      : start && end && start <= end
        ? [start, end]
        : null;

  /** 输入框展示文本：手输内容优先，其次选终点中的起点提示，最后回显已确认区间 */
  const inputValue =
    draft !== ""
      ? draft
      : phase === "end" && draftStart
        ? `${draftStart} ${sepText} `
        : committed?.[0] && committed?.[1]
          ? `${committed[0]} ${sepText} ${committed[1]}`
          : "";

  const commitDraft = () => {
    // 从输入文本中抽取前两个 yyyy-mm-dd
    const dates = (inputValue.match(/\d{4}-\d{2}-\d{2}/g) ?? []).slice(0, 2);
    if (dates.length !== 2) return;
    const [s, e] = dates;
    if (parseDate(s) && parseDate(e) && s <= e) {
      setRange([s, e]);
      resetDraft();
      setOpen(false);
    }
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      commitDraft();
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  };

  const resetDraft = () => {
    setDraft("");
    setDraftStart("");
    setPhase("start");
    setPreview(null);
  };

  const clearable = allowClear && !disabled && (committed?.[0] !== undefined || draftStart !== "" || draft !== "");

  const shared = {
    disabledDate,
    range: displayRange,
    onDayHover: (iso: string | null) => setPreview(iso),
  };

  const secondView = view
    ? (() => {
        const next = addMonths(new Date(view.year, view.month, 1), 1);
        return { year: next.getFullYear(), month: next.getMonth() };
      })()
    : undefined;

  return (
    <span ref={wrapperRef} className={cx("ax-daterange", clearable && "ax-daterange--clearable", className)} id={id}>
      <input
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="grid"
        aria-autocomplete="none"
        aria-label="日期范围"
        className="ax-daterange__input"
        placeholder={placeholderText}
        disabled={disabled}
        value={inputValue}
        onChange={(event) => setDraft(event.currentTarget.value)}
        onFocus={openPanel}
        onClick={openPanel}
        onKeyDown={handleKeyDown}
      />
      <Floating
        open={open}
        anchorRef={wrapperRef}
        placement="bottom-start"
        layer="dropdown"
        returnFocus={false}
        onClose={() => {
          setOpen(false);
          resetDraft();
        }}
        className="ax-daterange__panel"
      >
        <div className="ax-daterange__calendars">
          <Calendar view={view} onViewChange={setView} nav="both" {...shared} onChange={pick} />
          <Calendar
            view={secondView}
            onViewChange={(v) => {
              const prev = addMonths(new Date(v.year, v.month, 1), -1);
              setView({ year: prev.getFullYear(), month: prev.getMonth() });
            }}
            nav="next"
            {...shared}
            onChange={pick}
          />
        </div>
      </Floating>
      {clearable ? (
        <button
          type="button"
          aria-label="清除日期"
          className="ax-daterange__icon ax-daterange__clear"
          onMouseDown={(event) => {
            // 阻止抢走输入框焦点
            event.preventDefault();
            resetDraft();
            setRange(null);
          }}
        >
          <Icon name="close" size="sm" />
        </button>
      ) : (
        <span aria-hidden="true" className="ax-daterange__icon">
          <Icon name="calendar" size="sm" />
        </span>
      )}
    </span>
  );
}
