/**
 * 实现已收敛到 @weui-skill/core（三库共用唯一实现）。
 * 本文件仅保留 re-export，保持既有内部导入（"../_overlay" / "./_overlay"）与公开导出不变。
 */
export {
  computeOverlayPosition,
  focusableIn,
  trapFocus,
  lockScroll,
} from "@weui-skill/core";
export type {
  Rect,
  Placement,
  OverlayPositionOptions,
  OverlayPosition,
  CloseReason,
} from "@weui-skill/core";
