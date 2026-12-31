import {
  Segmented, Rate, Slider, InputNumber, Search, AutoComplete,
  Upload, Form, FormGroup, Input, Button, Paragraph,
} from "../../src/index";
import type { DocEntry } from "../types";

const segmented: DocEntry = {
  id: "segmented",
  title: "Segmented",
  subtitle: "分段控制",
  description: "2–5 项同宽的分段切换：1px 边容器、选中 action 填充 + on-action 文字、roving 键漫游。",
  demos: [
    {
      title: "基本用法",
      description: "超过 5 项请改用 Select。",
      code: `<Segmented ariaLabel="视图"\n  options={[{ value: "all", label: "全部" }, { value: "draft", label: "草稿" }]} />`,
      render: () => (
        <Segmented ariaLabel="视图" options={[{ value: "all", label: "全部" }, { value: "draft", label: "草稿" }, { value: "bin", label: "回收站" }]} />
      ),
    },
  ],
  api: [
    {
      section: "SegmentedProps",
      rows: [
        { name: "options", type: "SegmentedOption[]", required: true, description: "2–5 项；超出改用 Select" },
        { name: "value / defaultValue", type: "string", description: "受控 / 非受控选中值" },
        { name: "onChange", type: "(value, prev) => void", description: "变化回调（双参数）" },
        { name: "ariaLabel", type: "string", description: "可访问名称" },
      ],
    },
    {
      section: "SegmentedOption",
      rows: [
        { name: "value", type: "string", required: true, description: "选项值" },
        { name: "label", type: "ReactNode", required: true, description: "选项文字" },
        { name: "disabled", type: "boolean", description: "禁用选项" },
      ],
    },
  ],
};

const rate: DocEntry = {
  id: "rate",
  title: "Rate",
  subtitle: "评分",
  description: "5 个线描图形 + 文字结果；←/→ 调整；悬停预览；自定义文字渲染。",
  demos: [
    {
      title: "基本用法",
      code: `<Rate defaultValue={4} ariaLabel="评分" />\n<Rate defaultValue={4} ariaLabel="评分" readOnly />`,
      render: () => (
        <>
          <Rate defaultValue={4} ariaLabel="评分" />
          <Rate defaultValue={4} ariaLabel="评分" readOnly />
        </>
      ),
    },
  ],
  api: [
    {
      section: "RateProps",
      rows: [
        { name: "value / defaultValue", type: "number", description: "受控 / 非受控当前值（整星）" },
        { name: "onChange", type: "(value, prev) => void", description: "变化回调（双参数）" },
        { name: "ariaLabel", type: "string", description: "可访问名称" },
        { name: "renderText", type: "(value, max) => ReactNode", description: "自定义文字结果渲染；默认「4.0 / 5」等宽" },
        { name: "max", type: "number", default: "5", description: "星数" },
        { name: "readOnly", type: "boolean", default: "false", description: "只读展示" },
      ],
    },
  ],
};

const slider: DocEntry = {
  id: "slider",
  title: "Slider",
  subtitle: "滑动输入条",
  description: "44px 命中区、2px 轨道、16px 滑钮、48px 等宽当前值；分档刻度；Home/End 与方向键。",
  demos: [
    {
      title: "带刻度",
      code: `<Slider defaultValue={50} marks={[0, 50, 100]} ariaLabel="透明度" />`,
      render: () => (
        <div style={{ width: 280 }}>
          <Slider defaultValue={50} marks={[0, 50, 100]} ariaLabel="透明度" />
        </div>
      ),
      block: true,
    },
  ],
  api: [
    {
      section: "SliderProps",
      rows: [
        { name: "value / defaultValue", type: "number", description: "受控 / 非受控当前值" },
        { name: "onChange", type: "(value: number) => void", description: "变化回调" },
        { name: "min / max", type: "number", default: "0 / 100", description: "范围" },
        { name: "step", type: "number", default: "1", description: "步长" },
        { name: "marks", type: "number[]", description: "分档刻度：轨道下 12px 刻度，首尾对齐端点" },
        { name: "disabled", type: "boolean", description: "禁用" },
        { name: "ariaLabel", type: "string", description: "可访问名称" },
      ],
    },
  ],
};

const inputNumber: DocEntry = {
  id: "input-number",
  title: "InputNumber",
  subtitle: "数字输入",
  description: "步进按钮：到达边界时禁用；支持精度 / 步长。",
  demos: [
    {
      title: "基本用法",
      code: `<InputNumber label="件数" defaultValue={1} min={1} max={9} />`,
      render: () => <InputNumber label="件数" defaultValue={1} min={1} max={9} />,
    },
  ],
  api: [
    {
      section: "InputNumberProps",
      rows: [
        { name: "value / defaultValue", type: "number", description: "受控 / 非受控数值" },
        { name: "onChange", type: "(value: number | undefined) => void", description: "变化回调" },
        { name: "step", type: "number", default: "1", description: "步长" },
        { name: "precision", type: "number", default: "0", description: "精度（小数位数）" },
        { name: "min / max", type: "number", description: "最小 / 最大值（到达边界时对应步进按钮禁用）" },
        { name: "label / error / helperText", type: "ReactNode", description: "标签 / 错误 / 帮助文字，与 Input 同一套约定" },
        { name: "disabled", type: "boolean", description: "禁用" },
      ],
    },
  ],
};

const search: DocEntry = {
  id: "search",
  title: "Search",
  subtitle: "搜索框",
  description: "放大镜 + 清除；300ms 防抖（Enter 立即触发）；空结果行内提示。",
  demos: [
    {
      title: "基本用法",
      code: `<Search placeholder="检索画卷" onSearch={(v) => console.log(v)} />\n<Search variant="contained" placeholder="方框形态" />`,
      render: () => (
        <>
          <Search placeholder="检索画卷" onSearch={() => undefined} />
          <Search variant="contained" placeholder="方框形态" />
        </>
      ),
    },
  ],
  api: [
    {
      section: "SearchProps",
      rows: [
        { name: "value / defaultValue", type: "string", description: "受控 / 非受控输入值" },
        { name: "onChange", type: "(value: string) => void", description: "输入变化回调" },
        { name: "onSearch", type: "(value: string) => void", description: "防抖搜索回调（Enter 立即触发；输入变化按 debounce 延迟触发）" },
        { name: "debounce", type: "number", default: "300", description: "防抖毫秒；传 0 关闭防抖" },
        { name: "variant", type: '"underline" | "contained"', default: '"underline"', description: "下划线（表单）/ 方框（工具条）" },
        { name: "placeholder", type: "string", description: "占位文字" },
        { name: "emptyText", type: "ReactNode", description: "空结果行内提示：输入非空且提供本属性时显示" },
        { name: "disabled", type: "boolean", description: "禁用" },
        { name: "ariaLabel", type: "string", description: "可访问名称" },
      ],
    },
  ],
};

const autocomplete: DocEntry = {
  id: "autocomplete",
  title: "AutoComplete",
  subtitle: "自动完成",
  description: "输入联想：匹配段 500 字重；上下键 + Enter 回填；禁用项跳过。",
  demos: [
    {
      title: "基本用法",
      code: `<AutoComplete\n  options={[\n    { value: "山水画" }, { value: "花鸟册" }, { value: "人物卷" },\n  ]}\n  placeholder="输入建议…"\n/>`,
      render: () => (
        <AutoComplete
          options={[{ value: "山水画" }, { value: "花鸟册" }, { value: "人物卷" }, { value: "墨竹" }]}
          placeholder="输入建议…"
        />
      ),
    },
  ],
  api: [
    {
      section: "AutoCompleteProps",
      rows: [
        { name: "options", type: "AutoCompleteOption[]", required: true, description: "建议数据" },
        { name: "value / defaultValue", type: "string", description: "受控 / 非受控输入值" },
        { name: "onChange", type: "(value: string) => void", description: "输入变化（含建议选中回填）" },
        { name: "onSelect", type: "(value: string) => void", description: "选中某条建议" },
        { name: "placeholder", type: "string", description: "占位文字" },
        { name: "disabled", type: "boolean", description: "禁用" },
      ],
    },
    {
      section: "AutoCompleteOption",
      rows: [
        { name: "value", type: "string", required: true, description: "建议值（参与匹配）" },
        { name: "label", type: "ReactNode", description: "展示内容，缺省用 value" },
        { name: "disabled", type: "boolean", description: "禁用建议" },
      ],
    },
  ],
};

const upload: DocEntry = {
  id: "upload",
  title: "Upload",
  subtitle: "上传",
  description: "拖拽区 1px 虚线 + 文件清单：成功 / 失败状态与重试。",
  demos: [
    {
      title: "基本用法",
      code: `<Upload hint="或拖拽文件到此处" multiple onPick={(files) => console.log(files)} />`,
      render: () => <Upload hint="或拖拽文件到此处" multiple onPick={() => undefined} />,
      block: true,
    },
  ],
  api: [
    {
      section: "UploadProps",
      rows: [
        { name: "hint", type: "ReactNode", description: "提示文案（拖拽区内）" },
        { name: "buttonText", type: "string", default: '"选择文件"', description: "按钮文案" },
        { name: "accept", type: "string", description: "接受文件类型（原生属性）" },
        { name: "multiple", type: "boolean", default: "false", description: "多选" },
        { name: "disabled", type: "boolean", description: "禁用" },
        { name: "fileList / defaultFileList", type: "UploadFileItem[]", description: "文件清单受控 / 非受控" },
        { name: "onFileListChange", type: "(list) => void", description: "清单变化回调" },
        { name: "onPick", type: "(files: File[]) => void", description: "选择或拖入文件" },
        { name: "onRetry", type: "(item) => void", description: "点击某失败项的「重试」" },
      ],
    },
    {
      section: "UploadFileItem",
      rows: [
        { name: "key", type: "string", required: true, description: "唯一键" },
        { name: "name", type: "string", required: true, description: "文件名" },
        { name: "status", type: '"uploading" | "success" | "error"', required: true, description: "上传状态" },
        { name: "reason", type: "string", description: "失败原因（status=error 时展示）" },
      ],
    },
  ],
};

const form: DocEntry = {
  id: "form",
  title: "Form",
  subtitle: "表单",
  description: "单列优先，twoColumns 后 ≥768px 转两列；提交全量校验 + 滚动聚焦首个错误；FormGroup 分组（字段间距 20 / 组间 32）。",
  demos: [
    {
      title: "校验提交",
      description: "validate 返回以控件 id/name 为键的错误表；未通过时自动滚动并聚焦首个错误控件。",
      code: `<Form validate={(v) => (v.title ? {} : { title: "请填写题名" })} onSubmit={(v) => console.log(v)}>\n  <FormGroup title="画卷登记">\n    <Input label="题名" id="doc-title" name="title" required />\n    <InputNumber label="年代" id="doc-year" name="year" />\n  </FormGroup>\n  <Button variant="primary" type="submit">提交</Button>\n</Form>`,
      render: () => (
        <div style={{ width: "100%", maxWidth: 420 }}>
          <Form
            validate={(v): Record<string, string> => (v.title ? {} : { title: "请填写题名" })}
            onSubmit={() => undefined}
          >
            <FormGroup title="画卷登记">
              <Input label="题名" id="doc-title" name="title" required />
              <InputNumber label="年代" id="doc-year" name="year" />
            </FormGroup>
            <Button variant="primary" type="submit">提交</Button>
          </Form>
        </div>
      ),
      block: true,
    },
  ],
  api: [
    {
      section: "FormProps",
      rows: [
        { name: "validate", type: "(values: Record<string, string>) => Record<string, string>", description: "提交时全量校验：返回以控件 id/name 为键的错误表，空对象表示通过" },
        { name: "onSubmit", type: "(values) => void", description: "校验通过后的提交" },
        { name: "onInvalidSubmit", type: "(errors) => void", description: "校验未通过：带错误表回触，随后滚动并聚焦首个错误控件" },
        { name: "twoColumns", type: "boolean", default: "false", description: "≥768px 起两列排布（默认单列）" },
        { name: "legend", type: "ReactNode | false", default: '"＊ 为必填项"', description: "必填图例；传 false 关闭" },
      ],
    },
    {
      section: "FormGroup",
      rows: [{ name: "title", type: "ReactNode", description: "分组标题；字段间距 20、组间距 32" }],
    },
  ],
};

const field: DocEntry = {
  id: "field",
  title: "Field",
  subtitle: "表单字段描述",
  description: "为任意控件补齐 label / 错误 / 帮助 / 计数的无障碍关联，ids 由 useFieldA11y 生成。",
  demos: [
    {
      title: "说明",
      description: "一般场景直接使用带 label 的 Input / Textarea；Field 供自定义控件接入同一套 a11y 关联。",
      code: `// ids 由库内 useFieldA11y 生成，保证 aria-describedby 指向一致\n<Field htmlFor="my-input" label="题名" required error="请填写题名" ids={ids} />`,
      render: () => (
        <Paragraph size="sm">
          Field 通常在封装自定义控件时使用；日常表单直接使用 Input / Textarea / InputNumber 的内置字段关联。
        </Paragraph>
      ),
    },
  ],
  api: [
    {
      section: "FieldProps",
      rows: [
        { name: "htmlFor", type: "string", required: true, description: "关联控件的 id" },
        { name: "label", type: "ReactNode", description: "字段标签" },
        { name: "required", type: "boolean", default: "false", description: "必填：标签前置 danger 星号" },
        { name: "error", type: "ReactNode", description: "有值即错误态：danger 色文案，并由控件 aria-describedby 指向" },
        { name: "helperText", type: "ReactNode", description: "帮助文字" },
        { name: "count", type: "{ value: number; max: number }", description: "计数：超限时计数转 danger 并加入 aria-describedby" },
        { name: "ids", type: "FieldIds", required: true, description: "由 useFieldA11y 生成，保证文案节点与控件的 aria-describedby 指向一致" },
      ],
    },
  ],
};

export const formDocs: Record<string, DocEntry> = {
  segmented,
  rate,
  slider,
  "input-number": inputNumber,
  search,
  autocomplete,
  upload,
  form,
  field,
};
