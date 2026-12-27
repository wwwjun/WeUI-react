import { useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "../../utils";
import { Dropdown } from "../Dropdown/Dropdown";
import { Icon } from "../Icon/Icon";

export interface PaginationProps {
  total: number;
  /** 受控当前页（从 1 起） */
  current?: number;
  defaultCurrent?: number;
  /** 受控每页条数 */
  pageSize?: number;
  defaultPageSize?: number;
  pageSizeOptions?: number[];
  /** 页码或每页条数变化时回调 */
  onChange?: (page: number, pageSize: number) => void;
  /** 页码折叠阈值，默认 7 */
  foldAfter?: number;
  /** 是否显示跳转输入，默认显示 */
  showJump?: boolean;
  /** 跳转输入的可访问名称 */
  jumpLabel?: string;
  /** 自定义总数文案；缺省为「共 N 条」 */
  showTotal?: (total: number, range: [number, number]) => ReactNode;
  /** 只有一页时隐藏整个分页，默认 false */
  hideOnSinglePage?: boolean;
  /** 省略号点击步长（向前 / 向后翻），0 表示不可点，默认 5 */
  ellipsisStep?: number;
  className?: string;
}

type PageToken = number | "ellipsis";

function buildPages(current: number, count: number, foldAfter: number): PageToken[] {
  const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  if (count <= foldAfter) return range(1, count);
  // 折叠：首尾常显，当前页与左右各两页常显，间隙用「…」
  const keep = new Set([1, count, current - 2, current - 1, current, current + 1, current + 2]);
  const sorted = [...keep].filter((p) => p >= 1 && p <= count).sort((a, b) => a - b);
  const out: PageToken[] = [];
  let prev = 0;
  for (const p of sorted) {
    if (p - prev > 1) out.push("ellipsis");
    out.push(p);
    prev = p;
  }
  return out;
}

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 20, 50];

/**
 * Pagination · 文字页码 + 1px 下划线标当前；
 * 组成：总数 → 竖线 → 页码组 → 竖线 → 每页条数 → 竖线 → 跳转；> 7 页折叠。
 * 每页条数为 Dropdown 下拉（当前项勾选）；跳转输入为下划线风格；各控件高度与页码文字对齐。
 * 省略号可点击（步长默认 5），hover 显示快速翻页方向；hideOnSinglePage 单页隐藏。
 */
export function Pagination({
  total,
  current,
  defaultCurrent = 1,
  pageSize,
  defaultPageSize = 10,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  onChange,
  foldAfter = 7,
  showJump = true,
  jumpLabel = "跳转到指定页",
  showTotal,
  hideOnSinglePage = false,
  ellipsisStep = 5,
  className,
}: PaginationProps) {
  const [innerPage, setInnerPage] = useState(defaultCurrent);
  const [innerSize, setInnerSize] = useState(defaultPageSize);
  const [jumpDraft, setJumpDraft] = useState("");

  const size = pageSize ?? innerSize;
  const page = Math.min(Math.max(1, current ?? innerPage), Math.max(1, Math.ceil(total / size)));
  const count = Math.max(1, Math.ceil(total / size));

  const go = (next: number, nextSize = size) => {
    const clamped = Math.min(Math.max(1, next), Math.max(1, Math.ceil(total / nextSize)));
    if (current === undefined) setInnerPage(clamped);
    onChange?.(clamped, nextSize);
  };

  const changeSize = (nextSize: number) => {
    if (pageSize === undefined) setInnerSize(nextSize);
    // 条数变化后当前页可能越界，回到第 1 页
    if (current === undefined) setInnerPage(1);
    onChange?.(1, nextSize);
  };

  const handleJump = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return;
    const value = Number.parseInt(jumpDraft, 10);
    if (Number.isFinite(value)) go(value);
    setJumpDraft("");
  };

  if (hideOnSinglePage && count <= 1) return null;

  /** 省略号：区分左（向前）/ 右（向后） */
  const renderEllipsis = (side: "left" | "right", key: string) => {
    const step = ellipsisStep;
    const target = side === "left" ? Math.max(1, page - step) : Math.min(count, page + step);
    if (step <= 0 || (side === "left" && page - step < 1) || (side === "right" && page + step > count)) {
      return (
        <span key={key} className="ax-pagination__ellipsis" aria-hidden="true">
          …
        </span>
      );
    }
    const back = page - target;
    const forward = target - page;
    return (
      <button
        key={key}
        type="button"
        className={cx("ax-pagination__ellipsis", "ax-pagination__ellipsis--jump")}
        data-side={side}
        title={side === "left" ? `前 ${back} 页` : `后 ${forward} 页`}
        aria-label={side === "left" ? `向前 ${back} 页` : `向后 ${forward} 页`}
        onClick={() => go(target)}
      >
        <span className="ax-pagination__ellipsis-dots" aria-hidden="true">
          …
        </span>
        <span className="ax-pagination__ellipsis-arrow" aria-hidden="true">
          {side === "left" ? "«" : "»"}
        </span>
      </button>
    );
  };

  const range: [number, number] = [Math.min(total, (page - 1) * size + 1), Math.min(total, page * size)];
  const totalNode = showTotal ? showTotal(total, range) : `共 ${total} 条`;
  const tokens = buildPages(page, count, foldAfter);

  return (
    <nav aria-label="分页" className={cx("ax-pagination", className)}>
      <span className="ax-pagination__total">{totalNode}</span>
      <span className="ax-pagination__sep" aria-hidden="true" />

      <button
        type="button"
        className="ax-pagination__nav"
        aria-label="上一页"
        disabled={page <= 1}
        onClick={() => go(page - 1)}
      >
        上一页
      </button>

      {tokens.map((token, index) => {
        if (token === "ellipsis") {
          // 方向按间隙中点与当前页比较：间隙页全在当前页之前 → 左（向前翻），之后 → 右
          const prev = tokens[index - 1];
          const next = tokens[index + 1];
          const side =
            typeof prev === "number" && typeof next === "number" && (prev + next) / 2 > page
              ? "right"
              : "left";
          return renderEllipsis(side, `e${index}`);
        }
        return (
          <button
            key={token}
            type="button"
            className={cx("ax-pagination__page", token === page && "is-current")}
            aria-current={token === page ? "page" : undefined}
            onClick={() => go(token)}
          >
            {token}
          </button>
        );
      })}

      <button
        type="button"
        className="ax-pagination__nav"
        aria-label="下一页"
        disabled={page >= count}
        onClick={() => go(page + 1)}
      >
        下一页
      </button>

      <span className="ax-pagination__sep" aria-hidden="true" />
      <Dropdown
        arrow
        items={pageSizeOptions.map((option) => ({
          key: String(option),
          label: `${option} 条/页`,
          icon: option === size ? <Icon name="check" size="sm" aria-hidden="true" /> : undefined,
        }))}
        onSelect={(key) => changeSize(Number(key))}
        trigger={
          <button type="button" className="ax-pagination__size" aria-label="每页条数">
            {`${size} 条/页`}
          </button>
        }
      />

      {showJump ? (
        <>
          <span className="ax-pagination__sep" aria-hidden="true" />
          <label className="ax-pagination__jump-label">
            <span>跳至</span>
            <input
              type="number"
              className="ax-pagination__jump"
              aria-label={jumpLabel}
              min={1}
              max={count}
              value={jumpDraft}
              placeholder={`${page}`}
              onChange={(event) => setJumpDraft(event.target.value)}
              onKeyDown={handleJump}
            />
            <span>页</span>
          </label>
        </>
      ) : null}
    </nav>
  );
}
