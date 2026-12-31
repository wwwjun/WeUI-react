import { useMemo, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { cx } from "../../utils";
import { Icon } from "../Icon/Icon";
import {
  computeCheckStates,
  flattenVisibleTree,
  toggleTreeNodeCheck,
  type FlatTreeNode as FlatNode,
  type TreeNode,
} from "@weui-skill/core";

export type { TreeNode };

export interface TreeProps {
  data: TreeNode[];
  /** 选中节点 key（单选） */
  selectedKey?: string;
  defaultSelectedKey?: string;
  onSelect?: (key: string) => void;
  /** 勾选：父子联动，父级半选 */
  checkable?: boolean;
  checkedKeys?: string[];
  defaultCheckedKeys?: string[];
  onCheck?: (keys: string[]) => void;
  defaultExpandedKeys?: string[];
  expandedKeys?: string[];
  onExpand?: (keys: string[]) => void;
  className?: string;
}

/**
 * Tree：缩进 24/层 + 16px 展开箭头；选中 / 半选 / 展开三态；层级 ≤ 4。
 * 上下键在可见节点间漫游，左右键收起/展开，Enter 选中。
 */
export function Tree(props: TreeProps) {
  const {
    data,
    selectedKey: selectedProp,
    defaultSelectedKey,
    onSelect,
    checkable = false,
    checkedKeys: checkedProp,
    defaultCheckedKeys = [],
    onCheck,
    defaultExpandedKeys = [],
    expandedKeys: expandedProp,
    onExpand,
    className,
  } = props;
  const [innerSelected, setInnerSelected] = useState<string | undefined>(defaultSelectedKey);
  const [innerChecked, setInnerChecked] = useState<Set<string>>(() => new Set(defaultCheckedKeys));
  const [innerExpanded, setInnerExpanded] = useState<Set<string>>(() => new Set(defaultExpandedKeys));

  const selected = selectedProp !== undefined ? selectedProp : innerSelected;
  const checked = checkedProp !== undefined ? new Set(checkedProp) : innerChecked;
  const expanded = expandedProp !== undefined ? new Set(expandedProp) : innerExpanded;
  const checkStates = useMemo(() => computeCheckStates(data, checked), [data, checked]);
  const { leafChecked, allChecked, half: halfChecked } = checkStates;

  const setSelected = (key: string) => {
    if (selectedProp === undefined) setInnerSelected(key);
    onSelect?.(key);
  };

  const setChecked = (next: Set<string>) => {
    if (checkedProp === undefined) setInnerChecked(new Set(next));
    onCheck?.([...next]);
  };

  const setExpanded = (next: Set<string>) => {
    if (expandedProp === undefined) setInnerExpanded(new Set(next));
    onExpand?.([...next]);
  };

  /** 深度优先展平可见节点 */
  const flat = useMemo<FlatNode[]>(() => flattenVisibleTree(data, expanded), [data, expanded]);

  const toggleCheck = (node: TreeNode) => {
    const next = toggleTreeNodeCheck(data, leafChecked, node);
    if (next) setChecked(next);
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLUListElement>) => {
    const target = event.target as HTMLElement;
    if (!target.hasAttribute("data-tree-key")) return;
    const index = flat.findIndex((f) => f.node.key === target.getAttribute("data-tree-key"));
    if (index < 0) return;
    const current = flat[index]!;
    const focusBy = (i: number) => {
      const clamped = Math.max(0, Math.min(flat.length - 1, i));
      // 焦点漫游只在本棵树内进行，避免多棵树同页时跨树跳焦点
      event.currentTarget.querySelector<HTMLElement>(`[data-tree-key="${flat[clamped]!.node.key}"]`)?.focus();
    };
    if (event.key === "ArrowDown") {
      event.preventDefault();
      focusBy(index + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      focusBy(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      if (current.hasChildren && !current.expanded) setExpanded(new Set([...expanded, current.node.key]));
      else focusBy(index + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      if (current.hasChildren && current.expanded) {
        setExpanded(new Set([...expanded].filter((k) => k !== current.node.key)));
      } else focusBy(index - 1);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (checkable) toggleCheck(current.node);
      else if (!current.node.disabled) setSelected(current.node.key);
    }
  };

  return (
    <ul role="tree" className={cx("ax-tree", className)} onKeyDown={handleKeyDown}>
      {flat.map(({ node, depth, hasChildren, expanded: nodeExpanded }) => {
        const isSelected = selected === node.key;
        const isChecked = checkable && (node.children?.length ? allChecked.has(node.key) : leafChecked.has(node.key));
        const isHalf = checkable && !isChecked && halfChecked.has(node.key);
        return (
          <li
            key={node.key}
            role="treeitem"
            aria-level={depth + 1}
            aria-expanded={hasChildren ? nodeExpanded : undefined}
            aria-selected={!checkable ? isSelected || undefined : undefined}
          >
            <div
              data-tree-key={node.key}
              tabIndex={0}
              className={cx("ax-tree__row", {
                "ax-tree__row--selected": !checkable && isSelected,
                "ax-tree__row--disabled": node.disabled,
              })}
              style={{ paddingLeft: `calc(var(--tree-indent) * ${depth} + var(--space-sm))` }}
              onClick={() => {
                if (checkable) toggleCheck(node);
                else if (!node.disabled) setSelected(node.key);
              }}
            >
              <button
                type="button"
                tabIndex={-1}
                aria-label={nodeExpanded ? `收起 ${node.title}` : `展开 ${node.title}`}
                className={cx("ax-tree__arrow", {
                  "ax-tree__arrow--expanded": nodeExpanded,
                  "ax-tree__arrow--hidden": !hasChildren,
                })}
                onClick={(event) => {
                  event.stopPropagation();
                  if (!hasChildren) return;
                  if (nodeExpanded) setExpanded(new Set([...expanded].filter((k) => k !== node.key)));
                  else setExpanded(new Set([...expanded, node.key]));
                }}
              >
                <Icon name="right" size="sm" />
              </button>
              {checkable && (
                <span
                  role="checkbox"
                  aria-checked={isHalf ? "mixed" : isChecked}
                  aria-disabled={node.disabled || undefined}
                  aria-label={`勾选 ${node.title}`}
                  className={cx("ax-tree__checkbox", {
                    "ax-tree__checkbox--checked": isChecked,
                    "ax-tree__checkbox--half": isHalf,
                  })}
                />
              )}
              <span className="ax-tree__title">{node.title}</span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
