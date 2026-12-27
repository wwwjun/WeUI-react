import type { CSSProperties, ReactNode } from "react";
import { cx } from "../../utils";

export interface DescriptionsItem {
  key: string;
  label: ReactNode;
  value: ReactNode;
  /** 跨列数：默认 1，最大不超过 column；当前行放不下时换行起排 */
  span?: number;
}

export type DescriptionsLayout = "horizontal" | "vertical";

export type DescriptionsSize = "sm" | "md";

export interface DescriptionsProps {
  items: DescriptionsItem[];
  /** 每行列数：默认 3；窄屏（<768px）强制单列 */
  column?: number;
  /** 布局：horizontal 键值同行（默认）/ vertical 键上值下 */
  layout?: DescriptionsLayout;
  /** 带边框变体：1px 表格线 + 键列底色（bordered 下不显示冒号，对齐 antd） */
  bordered?: boolean;
  /** 密度：md 默认 / sm 紧凑（仅 bordered 单元格内距变化） */
  size?: DescriptionsSize;
  /** 键值间的全角冒号 */
  colon?: boolean;
  title?: ReactNode;
  /** 标题行右侧内容 */
  extra?: ReactNode;
  /** 键的自定义样式 */
  labelStyle?: CSSProperties;
  /** 值的自定义样式 */
  contentStyle?: CSSProperties;
  className?: string;
}

interface PlacedCell {
  item: DescriptionsItem;
  span: number;
  lastCol: boolean;
}

interface PlacedRow {
  cells: PlacedCell[];
  filled: number;
}

/** 按行放置：span 截断到 column，当前行放不下则换行起排（短行由占位格补齐，保证 bordered 网格闭合） */
function placeRows(items: DescriptionsItem[], column: number): PlacedRow[] {
  const rows: PlacedRow[] = [];
  let current: PlacedRow = { cells: [], filled: 0 };
  for (const item of items) {
    const span = Math.min(Math.max(1, Math.floor(item.span ?? 1)), column);
    if (current.filled + span > column) {
      rows.push(current);
      current = { cells: [], filled: 0 };
    }
    current.cells.push({ item, span, lastCol: false });
    current.filled += span;
    if (current.filled === column) {
      // 行末标记：该行最后一个单元格不再画右线
      const cells = current.cells;
      cells[cells.length - 1].lastCol = true;
      rows.push(current);
      current = { cells: [], filled: 0 };
    }
  }
  if (current.cells.length > 0) {
    const cells = current.cells;
    cells[cells.length - 1].lastCol = true;
    rows.push(current);
  }
  return rows;
}

/** Descriptions · 描述列表：语义 dl/dt/dd 网格；column 多列、vertical 布局、span 跨列、bordered 表格线 */
export function Descriptions({
  items,
  column = 3,
  layout = "horizontal",
  bordered = false,
  size = "md",
  colon = false,
  title,
  extra,
  labelStyle,
  contentStyle,
  className,
}: DescriptionsProps) {
  const col = Math.max(1, Math.floor(column));
  const rows = placeRows(items, col);
  const lastRowIndex = rows.length - 1;
  const showColon = colon && !bordered;

  const renderCell = (cell: PlacedCell, row: number, cellKey: string) => (
    <dl
      key={cellKey}
      className={cx(
        "ax-descriptions__cell",
        bordered && cell.lastCol && "ax-descriptions__cell--last-col",
        bordered && row === lastRowIndex && "ax-descriptions__cell--last-row",
      )}
      style={{ "--desc-span": String(cell.span) } as CSSProperties}
    >
      <dt className="ax-descriptions__label" style={labelStyle}>
        {cell.item.label}
        {showColon ? "：" : null}
      </dt>
      <dd className="ax-descriptions__value" style={contentStyle}>
        {cell.item.value}
      </dd>
    </dl>
  );

  return (
    <div
      className={cx(
        "ax-descriptions",
        bordered && "ax-descriptions--bordered",
        layout === "vertical" && "ax-descriptions--vertical",
        size === "sm" && "ax-descriptions--sm",
        className,
      )}
    >
      {title !== undefined || extra !== undefined ? (
        <div className="ax-descriptions__head">
          {title !== undefined ? <div className="ax-descriptions__title">{title}</div> : null}
          {extra !== undefined ? <div className="ax-descriptions__extra">{extra}</div> : null}
        </div>
      ) : null}
      <div className="ax-descriptions__list" style={{ "--desc-cols": String(col) } as CSSProperties}>
        {rows.map((row, r) => {
          const nodes = row.cells.map((cell) => renderCell(cell, r, cell.item.key));
          const fill = col - row.filled;
          if (bordered && fill > 0) {
            nodes.push(
              <div
                key={`fill-${r}`}
                aria-hidden="true"
                className={cx(
                  "ax-descriptions__cell ax-descriptions__cell--fill",
                  "ax-descriptions__cell--last-col",
                  r === lastRowIndex && "ax-descriptions__cell--last-row",
                )}
                style={{ "--desc-span": String(fill) } as CSSProperties}
              />,
            );
          }
          return nodes;
        })}
      </div>
    </div>
  );
}
