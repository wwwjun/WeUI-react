/**
 * 实现已收敛到 @weui-skill/core（三库共用唯一实现）。
 * 本文件仅保留 re-export，保持既有内部导入与公开导出不变。
 */
export {
  applyTheme,
  getTheme,
  themeInitScript,
  THEME_ATTRIBUTE,
  THEME_STORAGE_KEY,
} from "@weui-skill/core";
export type { ThemeMode } from "@weui-skill/core";
