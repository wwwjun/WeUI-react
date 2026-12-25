import type { ReactNode } from "react";

/** 属性表的一行 */
export interface PropRow {
  name: string;
  type: string;
  default?: string;
  required?: boolean;
  description: string;
}

/** 一个演示：render() 为实时渲染，code 为展示的源码 */
export interface DemoDef {
  title: string;
  description?: string;
  code: string;
  render: () => ReactNode;
  /** 画布改为上下堆叠布局（默认水平居中换行） */
  block?: boolean;
}

/** 组件 API 的一个分组（对应 antd 的「API」下小节） */
export interface ApiSection {
  section: string;
  rows: PropRow[];
}

export interface DocEntry {
  id: string;
  /** 英文名（菜单主标题） */
  title: string;
  /** 中文名（菜单副标题） */
  subtitle: string;
  description?: string;
  demos: DemoDef[];
  api: ApiSection[];
}

export interface ComponentMeta {
  id: string;
  title: string;
  subtitle: string;
  category: string;
}

export interface CategoryMeta {
  id: string;
  title: string;
  components: string[];
}
