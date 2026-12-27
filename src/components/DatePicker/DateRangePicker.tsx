import { useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { cx } from "../../utils";
import { Icon } from "../Icon/Icon";
import { Floating } from "../_floating";
import { Calendar, type CalendarProps, type CalendarView } from "../Calendar/Calendar";
import { addMonths, formatDate, parseDate } from "../_date";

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
  /** 占位文字：[起, 止] 或统一一个 */
  placeholder?: [string, string] | string;
  /** 起止分隔符，默认 "~" */
  separator?: ReactNode;
  id?: string;
  className?: string;
}

type Phase = "start" | "end";

/**
 * DateRangePicker：参照 antd 双面板月历（联动翻月）。
 * 第一次选起点、第二次选终点（终点早于起点则重新开始）；选终点期间悬停预览区间；
 * 面板复用 Calendar，两端均可手输、Enter 确认。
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
  const [startPh, endPh] = Array.isArray(placeholder) ? placeholder : [placeholder ?? "开始日期", placeholder ?? "结束日期"];

  const wrapperRef = useRef<HTMLSpanElement | null>(null);
  const [inner, setInner] = useState<[string, string] | undefined>(defaultValue);
  const [open, setOpen] = useState(false);
  const [draftStart, setDraftStart] = useState("");
  const [draftEnd, setDraftEnd] = useState("");
  const [phase, setPhase] = useState<Phase>("start");
  const [preview, setPreview] = useState<string | null>(null);
  const [view, setView] = useState<CalendarView | undefined>(undefined);

  const committed = valueProp !== undefined ? valueProp : inner;
  // 选择中显示 draft；否则显示受控 / 内部值
  const start = draftStart || committed?.[0] || "";
  const end = draftEnd || committed?.[1] || "";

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
      setDraftEnd("");
      setPhase("end");
      return;
    }
    // 终点早于起点：重新开始
    if (start && iso < start) {
      setDraftStart(iso);
      setPhase("end");
      return;
    }
    setDraftEnd(iso);
    setRange([start, iso]);
    setDraftStart("");
    setDraftEnd("");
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

  const commitDraft = () => {
    const s = parseDate(start);
    const e = parseDate(end);
    if (s && e && formatDate(s) <= formatDate(e)) {
      setRange([formatDate(s), formatDate(e)]);
      setDraftStart("");
      setDraftEnd("");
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
    setDraftStart("");
    setDraftEnd("");
    setPhase("start");
    setPreview(null);
  };

  const clearable = allowClear && !disabled && (start !== "" || end !== "");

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
        aria-label="开始日期"
        className="ax-daterange__input"
        placeholder={startPh}
        disabled={disabled}
        value={start}
        onChange={(event) => setDraftStart(event.currentTarget.value)}
        onFocus={openPanel}
        onClick={openPanel}
        onKeyDown={handleKeyDown}
      />
      <span aria-hidden="true" className="ax-daterange__separator">
        {separator}
      </span>
      <input
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="grid"
        aria-autocomplete="none"
        aria-label="结束日期"
        className="ax-daterange__input"
        placeholder={endPh}
        disabled={disabled}
        value={end}
        onChange={(event) => setDraftEnd(event.currentTarget.value)}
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
