import { useMemo, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { cx } from "../../utils";
import { Icon } from "../Icon/Icon";

export interface TreeNode {
  key: string;
  title: string;
  disabled?: boolean;
  children?: TreeNode[];
}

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

interface FlatNode {
  node: TreeNode;
  depth: number;
  hasChildren: boolean;
  expanded: boolean;
}

/**
 * 勾选三态推导：叶子以 checked 集为准；父级「全选 = 子树叶子全勾」「半选 = 部分勾」。
 * 归一化：父级 key 出现在集合中视作其全部叶子勾选。
 */
interface CheckStates {
  /** 叶子勾选集合（归一化后） */
  leafChecked: Set<string>;
  /** 全选父级 key 集合 */
  allChecked: Set<string>;
  /** 半选父级 key 集合 */
  half: Set<string>;
}

function computeCheckStates(data: TreeNode[], raw: Set<string>): CheckStates {
  const leafChecked = new Set<string>();
  const allChecked = new Set<string>();
  const half = new Set<string>();
  const collectLeaves = (node: TreeNode, out: Set<string>) => {
    if (node.children?.length) for (const c of node.children) collectLeaves(c, out);
    else out.add(node.key);
  };
  const walk = (nodes: TreeNode[]) => {
    for (const node of nodes) {
      if (node.children?.length) {
        if (raw.has(node.key)) collectLeaves(node, leafChecked);
        else walk(node.children);
      } else if (raw.has(node.key)) {
        leafChecked.add(node.key);
      }
    }
  };
  walk(data);
  const walkStates = (nodes: TreeNode[]): { total: number; checked: number } => {
    let total = 0;
    let checkedCount = 0;
    for (const node of nodes) {
      if (node.children?.length) {
        const sub = walkStates(node.children);
        if (sub.total > 0 && sub.checked === sub.total) allChecked.add(node.key);
        else if (sub.checked > 0) half.add(node.key);
        total += sub.total;
        checkedCount += sub.checked;
      } else {
        total += 1;
        if (leafChecked.has(node.key)) checkedCount += 1;
      }
    }
    return { total, checked: checkedCount };
  };
  walkStates(data);
  return { leafChecked, allChecked, half };
}

/** 收集节点子树内全部叶子 key（勾选联动用） */
function collectLeavesOf(node: TreeNode, out: string[]) {
  if (node.children?.length) for (const c of node.children) collectLeavesOf(c, out);
  else out.push(node.key);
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
  const flat = useMemo<FlatNode[]>(() => {
    const out: FlatNode[] = [];
    const walk = (nodes: TreeNode[], depth: number) => {
      for (const node of nodes) {
        const hasChildren = Boolean(node.children?.length);
        const nodeExpanded = hasChildren && expanded.has(node.key);
        out.push({ node, depth, hasChildren, expanded: nodeExpanded });
        if (nodeExpanded) walk(node.children!, depth + 1);
      }
    };
    walk(data, 0);
    return out;
  }, [data, expanded]);

  /** 收集节点自身 + 全部后代 key（展开输出用） */
  const collectAll = (nodes: TreeNode[], acc: Set<string>) => {
    for (const node of nodes) {
      acc.add(node.key);
      if (node.children?.length) collectAll(node.children, acc);
    }
    return acc;
  };

  const findNode = (nodes: TreeNode[], key: string): TreeNode | null => {
    for (const node of nodes) {
      if (node.key === key) return node;
      if (node.children?.length) {
        const found = findNode(node.children, key);
        if (found) return found;
      }
    }
    return null;
  };

  /** 全量展开输出：叶子勾选集 + 全选父级，供受控消费方直接回传 */
  const emitChecked = (leaves: Set<string>): Set<string> => {
    const full = new Set(leaves);
    for (const key of computeCheckStates(data, leaves).allChecked) full.add(key);
    return full;
  };

  const toggleCheck = (node: TreeNode) => {
    if (node.disabled) return;
    const leaves = new Set(leafChecked);
    if (node.children?.length) {
      const subtreeLeaves: string[] = [];
      collectLeavesOf(node, subtreeLeaves);
      const allOn = subtreeLeaves.every((k) => leaves.has(k));
      for (const k of subtreeLeaves) {
        if (allOn) leaves.delete(k);
        else leaves.add(k);
      }
    } else if (leaves.has(node.key)) {
      leaves.delete(node.key);
    } else {
      leaves.add(node.key);
    }
    setChecked(emitChecked(leaves));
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
