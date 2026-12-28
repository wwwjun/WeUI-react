import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { Floating } from "../_floating";
import { useControllableState, useRovingFocus } from "../_hooks";
import { Icon } from "../Icon/Icon";
import { cx } from "../../utils";

/** 菜单项：带 children 时为子菜单（vertical/horizontal 弹出、inline 行内展开） */
export interface MenuItemType {
  key: string;
  label: ReactNode;
  /** 前置 16px 线描图标 */
  icon?: ReactNode;
  danger?: boolean;
  disabled?: boolean;
  children?: MenuItemType[];
}

/** 分组：muted 分组标题，不加分隔线 */
export interface MenuGroup {
  type: "group";
  key: string;
  label: ReactNode;
  children: MenuItemType[];
}

/** 分隔线 */
export interface MenuDivider {
  type: "divider";
  key?: string;
}

export type MenuEntry = MenuItemType | MenuGroup | MenuDivider;

export type MenuMode = "vertical" | "horizontal" | "inline";

export interface MenuProps {
  items: MenuEntry[];
  /** 模式：vertical 垂直导航（子级弹出）/ horizontal 顶部导航（子级下弹）/ inline 侧边导航（子级行内展开），默认 vertical */
  mode?: MenuMode;
  /** 受控选中项 */
  selectedKey?: string;
  defaultSelectedKey?: string;
  onSelectedChange?: (key: string) => void;
  /** 选中某项时回调（叶子项） */
  onSelect?: (key: string) => void;
  /** 紧凑模式：项高 32（默认 40） */
  compact?: boolean;
  className?: string;
}

function isGroup(entry: MenuEntry): entry is MenuGroup {
  return (entry as MenuGroup).type === "group";
}

function isDivider(entry: MenuEntry): entry is MenuDivider {
  return (entry as MenuDivider).type === "divider";
}

/**
 * Menu · 就地渲染的导航菜单：vertical 弹出子级、horizontal 顶栏下弹、inline 行内展开缩进；
 * 选中信号：vertical/inline 左侧 2px action 线 + surface-muted 底，horizontal 底部 2px action 线；
 * 弹出子级 ≤1 层，更深层级行内展开。
 */
export function Menu({ items, mode = "vertical", selectedKey, defaultSelectedKey, onSelectedChange, onSelect, compact = false, className }: MenuProps) {
  const [selected, setSelected] = useControllableState<string | undefined>(
    selectedKey,
    defaultSelectedKey,
    onSelectedChange ? (next) => { if (next !== undefined) onSelectedChange(next); } : undefined,
  );
  const [subOpenKey, setSubOpenKey] = useState<string | null>(null);
  const [inlineOpenKeys, setInlineOpenKeys] = useState<string[]>([]);
  const subTriggerRefs = useRef(new Map<string, HTMLElement>());
  /** 悬停开合的延迟关闭计时器：从触发器移到面板的间隙内不闪关 */
  const hoverTimer = useRef<number | null>(null);
  /** 本次子面板是否由点击打开：悬停已打开时点击不再切换关闭 */
  const openedByClick = useRef(false);
  const roving = useRovingFocus({
    itemSelector: ".ax-menu__item",
    orientation: mode === "horizontal" ? "horizontal" : "vertical",
  });

  // 选中项的全部父级 key：父菜单展示激活样式
  const activeAncestors = useMemo(() => {
    const ancestors = new Set<string>();
    const walk = (entries: MenuEntry[], chain: string[]) => {
      for (const entry of entries) {
        if (isDivider(entry)) continue;
        if (isGroup(entry)) {
          walk(entry.children, chain);
          continue;
        }
        if (entry.children) {
          walk(entry.children, [...chain, entry.key]);
          continue;
        }
        if (entry.key === selected) chain.forEach((k) => ancestors.add(k));
      }
    };
    walk(items, []);
    return ancestors;
  }, [items, selected]);

  const clearHoverTimer = () => {
    if (hoverTimer.current !== null) {
      window.clearTimeout(hoverTimer.current);
      hoverTimer.current = null;
    }
  };

  const openSub = (key: string, byClick = false) => {
    clearHoverTimer();
    openedByClick.current = byClick;
    setSubOpenKey(key);
  };

  /** 移出后延迟收起：移入面板时 onMouseEnter 会取消 */
  const scheduleSubClose = () => {
    clearHoverTimer();
    hoverTimer.current = window.setTimeout(() => {
      hoverTimer.current = null;
      openedByClick.current = false;
      setSubOpenKey(null);
    }, 150);
  };

  useEffect(() => clearHoverTimer, []);

  const pick = (item: MenuItemType) => {
    if (item.disabled) return;
    setSelected(item.key);
    onSelect?.(item.key);
    // 选中叶子项后收起所有弹出子菜单
    setSubOpenKey(null);
  };

  const toggleInline = (key: string) => {
    setInlineOpenKeys((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  /** 渲染项；inline 模式或 depth ≥ 2 时子级行内展开，其余弹出 */
  const renderItem = (item: MenuItemType, depth: number): ReactNode => {
    const itemCls = cx(
      "ax-menu__item",
      { "ax-menu__item--danger": item.danger, "ax-menu__item--disabled": item.disabled, "ax-menu__item--parent": Boolean(item.children) },
      selected === item.key && "ax-menu__item--selected",
      // 子级含选中项时父级也亮激活态
      activeAncestors.has(item.key) && "ax-menu__item--active",
    );
    const icon = item.icon ? <span className="ax-menu__icon">{item.icon}</span> : null;
    const indentStyle = depth > 1 ? { paddingLeft: `calc(var(--space-md) + ${(depth - 1) * 20}px)` } : undefined;

    if (!item.children) {
      return (
        <button
          key={item.key}
          type="button"
          role="menuitem"
          className={itemCls}
          style={indentStyle}
          disabled={item.disabled}
          onClick={() => pick(item)}
        >
          {icon}
          <span className="ax-menu__label">{item.label}</span>
        </button>
      );
    }

    const inlineExpand = mode === "inline" || depth >= 2;
    const expanded = inlineExpand ? inlineOpenKeys.includes(item.key) : subOpenKey === item.key;

    const button = (
      <button
        type="button"
        role="menuitem"
        aria-haspopup={inlineExpand ? undefined : "menu"}
        aria-expanded={expanded}
        className={itemCls}
        style={indentStyle}
        disabled={item.disabled}
        ref={
          inlineExpand
            ? undefined
            : (node) => {
                if (node) subTriggerRefs.current.set(item.key, node);
                else subTriggerRefs.current.delete(item.key);
              }
        }
        onClick={() => {
          if (inlineExpand) {
            toggleInline(item.key);
            return;
          }
          // 点击可切换开合；但悬停已打开时不重复切换（保持打开）
          if (subOpenKey === item.key && openedByClick.current) {
            clearHoverTimer();
            openedByClick.current = false;
            setSubOpenKey(null);
          } else {
            openSub(item.key, true);
          }
        }}
        onMouseEnter={inlineExpand ? undefined : () => openSub(item.key)}
        onMouseLeave={inlineExpand ? undefined : scheduleSubClose}
      >
        {icon}
        <span className="ax-menu__label">{item.label}</span>
        <Icon
          name={inlineExpand ? (expanded ? "down" : "right") : mode === "horizontal" ? "down" : "right"}
          size="sm"
          className="ax-menu__arrow"
        />
      </button>
    );

    if (inlineExpand) {
      return (
        <span key={item.key} className="ax-menu__branch">
          {button}
          {expanded ? <span className="ax-menu__inline">{item.children.map((child) => renderItem(child, depth + 1))}</span> : null}
        </span>
      );
    }

    return (
      <span key={item.key} className="ax-menu__branch">
        {button}
        {expanded ? (
          <Floating
            open
            anchorRef={{ current: subTriggerRefs.current.get(item.key) ?? null }}
            placement={mode === "horizontal" ? "bottom-start" : "right"}
            layer="dropdown"
            initialFocus="none"
            onClose={() => {
              openedByClick.current = false;
              setSubOpenKey(null);
            }}
            role="menu"
            className="ax-menu__panel ax-menu__panel--sub"
            onMouseEnter={clearHoverTimer}
            onMouseLeave={scheduleSubClose}
          >
            {item.children.map((child) => renderItem(child, depth + 1))}
          </Floating>
        ) : null}
      </span>
    );
  };

  const renderEntry = (entry: MenuEntry, depth: number, index: number): ReactNode => {
    if (isDivider(entry)) {
      return <span key={entry.key ?? `divider-${index}`} role="separator" className="ax-menu__divider" />;
    }
    if (isGroup(entry)) {
      return (
        <span key={entry.key} className="ax-menu__group">
          <span className="ax-menu__group-title">{entry.label}</span>
          {entry.children.map((child) => renderItem(child, depth))}
        </span>
      );
    }
    return renderItem(entry, depth);
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    roving.onKeyDown(event);
  };

  return (
    <div
      className={cx("ax-menu", `ax-menu--${mode}`, compact && "ax-menu--compact", className)}
      role="menu"
      aria-orientation={mode === "horizontal" ? "horizontal" : "vertical"}
      onKeyDown={handleKeyDown}
    >
      {items.map((entry, i) => renderEntry(entry, 1, i))}
    </div>
  );
}
