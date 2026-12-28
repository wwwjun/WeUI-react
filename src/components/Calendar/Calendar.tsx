import { useMemo, useState, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent } from "react";
import { cx } from "../../utils";
import { Icon } from "../Icon/Icon";
import {
  WEEK_LABELS,
  addDays,
  addMonths,
  formatDate,
  isSameDay,
  isWeekend,
  monthGrid,
  parseDate,
} from "../_date";

export interface CalendarView {
  year: number;
  month: number;
}

export interface CalendarProps {
  /** 选中的日期（yyyy-mm-dd，本地时区） */
  value?: string;
  defaultValue?: string;
  onChange?: (date: string) => void;
  /** 事件点：这些日期在数字下显示 4px 圆点 */
  events?: string[];
  /** 返回 true 的日期禁用（可读、不可选） */
  disabledDate?: (date: Date) => boolean;
  /** 受控视图（年月）；不传则内部维护 */
  view?: CalendarView;
  defaultView?: CalendarView;
  onViewChange?: (view: CalendarView) => void;
  /** 区间高亮：端点按选中样式，中间淡色（RangePicker 悬停预览 / 已选区间） */
  range?: [string, string] | null;
  /** 悬停某日回调（传 null 表示移出网格）；RangePicker 悬停预览用 */
  onDayHover?: (date: string | null) => void;
  /** 导航按钮：both 前后都显示（默认）/ prev 仅上月 / next 仅下月 / none 隐藏 */
  nav?: "both" | "prev" | "next" | "none";
  className?: string;
}

/** 周 × 日网格；roving tabindex：焦点跟随选中日（无选中跟今天） */
export function Calendar(props: CalendarProps) {
  const {
    value: valueProp,
    defaultValue,
    onChange,
    events,
    disabledDate,
    view: viewProp,
    defaultView,
    onViewChange,
    range,
    onDayHover,
    nav = "both",
    className,
  } = props;
  const [inner, setInner] = useState<string | undefined>(defaultValue);
  const value = valueProp !== undefined ? valueProp : inner;
  const selected = value ? parseDate(value) : null;

  const today = new Date();
  const [innerView, setInnerView] = useState<CalendarView>(() => {
    if (defaultView) return defaultView;
    const base = selected ?? today;
    return { year: base.getFullYear(), month: base.getMonth() };
  });
  const view = viewProp ?? innerView;

  const changeView = (next: CalendarView) => {
    if (viewProp === undefined) setInnerView(next);
    onViewChange?.(next);
  };

  const days = useMemo(() => monthGrid(view.year, view.month), [view.year, view.month]);
  const eventSet = new Set(events ?? []);
  const rangeStart = range?.[0] ? parseDate(range[0]) : null;
  const rangeEnd = range?.[1] ? parseDate(range[1]) : null;

  const commit = (date: Date) => {
    const iso = formatDate(date);
    if (valueProp === undefined) setInner(iso);
    onChange?.(iso);
  };

  const focusableDate = selected ?? today;
  const focusableIso = formatDate(focusableDate);

  const moveAndCommit = (date: Date) => {
    changeView({ year: date.getFullYear(), month: date.getMonth() });
    if (!disabledDate?.(date)) commit(date);
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    const iso = target.getAttribute("data-date");
    if (!iso) return;
    const current = parseDate(iso)!;
    const step: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (event.key in step) {
      event.preventDefault();
      moveAndCommit(addDays(current, step[event.key]!));
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      // Home/End：本月首日 / 末日（末日 = 次月 0 号）
      const date = event.key === "Home" ? new Date(view.year, view.month, 1) : new Date(view.year, view.month + 1, 0);
      moveAndCommit(date);
    } else if (event.key === "PageUp" || event.key === "PageDown") {
      event.preventDefault();
      changeView((() => {
        const next = addMonths(new Date(view.year, view.month, 1), event.key === "PageUp" ? -1 : 1);
        return { year: next.getFullYear(), month: next.getMonth() };
      })());
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (!disabledDate?.(current)) commit(current);
    }
  };

  const handleDayHover = (event: ReactMouseEvent<HTMLElement>) => {
    const iso = event.currentTarget.getAttribute("data-date");
    onDayHover?.(iso);
  };

  const showPrev = nav === "both" || nav === "prev";
  const showNext = nav === "both" || nav === "next";

  return (
    <div className={cx("ax-calendar", className)} onMouseLeave={() => onDayHover?.(null)}>
      <div className="ax-calendar__head">
        {showPrev ? (
          <button
            type="button"
            className="ax-calendar__nav"
            aria-label="上一个月"
            onClick={() => {
              const next = addMonths(new Date(view.year, view.month, 1), -1);
              changeView({ year: next.getFullYear(), month: next.getMonth() });
            }}
          >
            <Icon name="left" size="sm" />
          </button>
        ) : (
          <span className="ax-calendar__nav-spacer" aria-hidden="true" />
        )}
        <span className="ax-calendar__title" aria-live="polite">
          {view.year} 年 {view.month + 1} 月
        </span>
        {showNext ? (
          <button
            type="button"
            className="ax-calendar__nav"
            aria-label="下一个月"
            onClick={() => {
              const next = addMonths(new Date(view.year, view.month, 1), 1);
              changeView({ year: next.getFullYear(), month: next.getMonth() });
            }}
          >
            <Icon name="right" size="sm" />
          </button>
        ) : (
          <span className="ax-calendar__nav-spacer" aria-hidden="true" />
        )}
      </div>
      <div className="ax-calendar__grid" role="grid" onKeyDown={handleKeyDown}>
        <div role="row" className="ax-calendar__row">
          {WEEK_LABELS.map((label) => (
            <span key={label} role="columnheader" className="ax-calendar__weekday">
              {label}
            </span>
          ))}
        </div>
        {Array.from({ length: 6 }, (_, week) => (
          <div key={week} role="row" className="ax-calendar__row">
            {days.slice(week * 7, week * 7 + 7).map((date) => {
              const iso = formatDate(date);
              const inMonth = date.getMonth() === view.month;
              const isEndpoint =
                (selected !== null && isSameDay(date, selected)) ||
                (rangeStart !== null && isSameDay(date, rangeStart)) ||
                (rangeEnd !== null && isSameDay(date, rangeEnd));
              const inRange =
                rangeStart !== null && rangeEnd !== null && !isEndpoint &&
                date.getTime() > rangeStart.getTime() && date.getTime() < rangeEnd.getTime();
              const isToday = isSameDay(date, today);
              const disabled = disabledDate?.(date) ?? false;
              return (
                <button
                  key={iso}
                  type="button"
                  role="gridcell"
                  data-date={iso}
                  aria-selected={isEndpoint || undefined}
                  aria-disabled={disabled || undefined}
                  aria-current={isToday ? "date" : undefined}
                  tabIndex={iso === focusableIso ? 0 : -1}
                  className={cx("ax-calendar__day", {
                    "ax-calendar__day--outside": !inMonth,
                    "ax-calendar__day--selected": isEndpoint,
                    "ax-calendar__day--in-range": inRange,
                    "ax-calendar__day--today": isToday && !isEndpoint,
                    "ax-calendar__day--weekend": isWeekend(date) && inMonth,
                    "ax-calendar__day--disabled": disabled,
                    "ax-calendar__day--event": eventSet.has(iso),
                  })}
                  onMouseEnter={handleDayHover}
                  onClick={() => {
                    if (!disabled) commit(date);
                  }}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
