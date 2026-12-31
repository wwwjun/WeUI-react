/**
 * 通用钩子：受控 / 非受控状态。方向键漫游已迁入 @weui-skill/core（RovingFocus 控制器），
 * 本文件只保留 React 侧薄适配，不再保存算法实现。
 */
import { useCallback, useRef, useState, type KeyboardEvent } from "react";
import { RovingFocus, type RovingFocusOptions } from "@weui-skill/core";

export type { RovingFocusOptions };

/**
 * 受控 / 非受控统一的值：传了 value 即受控，否则用内部状态。
 * set(next) 在值真正变化时调用 onChange(next, prev)；受控时内部不存值。
 */
export function useControllableState<T>(
  value: T | undefined,
  defaultValue: T | (() => T),
  onChange?: (next: T, prev: T) => void,
): [T, (next: T | ((prev: T) => T)) => void] {
  const [inner, setInner] = useState<T>(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? (value as T) : inner;
  const currentRef = useRef(current);
  const onChangeRef = useRef(onChange);

  currentRef.current = current;
  onChangeRef.current = onChange;

  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      const prev = currentRef.current;
      const resolved = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
      if (Object.is(resolved, prev)) return;
      // 先更新引用：同一帧内连续调用时后续调用读到的是最新值
      currentRef.current = resolved;
      if (!controlled) setInner(resolved);
      onChangeRef.current?.(resolved, prev);
    },
    [controlled],
  );

  return [current, set];
}

/**
 * 方向键漫游（roving tabindex）：容器挂 onKeyDown，只有当前项 tabIndex=0，其余 -1。
 * ← → ↑ ↓ Home End 与 typeahead 由 core 的 RovingFocus 处理；调用方只需在 onMove 里更新「当前项」。
 */
export function useRovingFocus(options: RovingFocusOptions) {
  const controllerRef = useRef<RovingFocus | null>(null);
  // 每次渲染同步最新 options（onMove 等回调闭包随 props/state 更新）
  if (!controllerRef.current) controllerRef.current = new RovingFocus(options);
  controllerRef.current.options = options;

  const focusItem = useCallback((container: HTMLElement, index: number) => {
    controllerRef.current!.focusItem(container, index);
  }, []);

  const onKeyDown = useCallback((event: KeyboardEvent<HTMLElement>) => {
    controllerRef.current!.keydown(event.nativeEvent, event.currentTarget);
  }, []);

  return { onKeyDown, focusItem };
}
