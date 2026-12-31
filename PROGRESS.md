# 工作进度交接文档

> **迁出说明（2026-12-25）**：本仓库 `WeUI-react` 已从 `WeUI-skill` monorepo 迁出独立（原 `packages/react` → 本仓库根）。
> 以下记录为迁出前在 WeUI-skill 仓库开发时的历史快照，路径均为当时的 `packages/react` 视角（对应本仓库根）；
> 主题 token 源已从「规范包 styles/<风格>/preview/theme.css 实时读取」改为「固化到本仓库 tokens/<风格>/theme.css」，
> 样式校验已裁剪为独立脚本 scripts/verify-css.mjs（原规范包 verify.mjs 第 7 项）。


> 更新时间：2026-12-24（第三批） · 适用对象：切换账号后继续本仓库开发的 Agent / 维护者
> 当前状态：**交接基线全绿**（校验 0 errors / 0 warnings、类型检查通过、331 个测试通过、构建与入口自检通过）。所有改动**尚未提交 git**。

## 1. 用户在本次开发中的明确决策

1. 组件库与规范**同仓**（monorepo，`packages/react`），不另起仓库。
2. **只实现宋代美学（`song-aesthetic`）**，极简风格（`minimal`）暂不实现。
3. 按 **Ant Design 的组件清单逐个自动实现**，不再逐个确认；取值以本仓库规范为准，规范里没有登记的组件不凭空发明。

## 2. 已完成的阶段

### 阶段 A：规范层（原有基线）
- 规范包 `weui-skill` 1.0.0：两套风格包（`minimal` / `song-aesthetic`）、58 类组件契约（`references/components.md`）、实现指南、a11y 验收清单、`scripts/verify.mjs`、GitHub Pages 预览站。
- 已安装的规范包（不含 `packages/`）运行校验仍为 0 errors / 0 warnings，第 7 项组件样式检查自动跳过。

### 阶段 B：组件库骨架 + 首批 10 个组件（任务 #1–#5，已完成）
- 根 `package.json` 使用 npm workspaces；包 `@weui-skill/react` 0.1.0，尚未发布到 npm。
- 构建：Vite 库模式 + `tsc -p tsconfig.build.json` 生成 `.d.ts` + `scripts/check-exports.mjs` 自检入口映射。
- 主题：`scripts/build-themes.mjs` 从 `styles/song-aesthetic/preview/theme.css` + `src/styles/recipes/song-aesthetic.css`（组件变量）合成 `src/styles/themes/song-aesthetic.css`；生成物已 gitignore，规范变了重新生成即可，组件样式不动。
- 首批 10 个组件（各含实现 + 样式 + 测试）：`Button`、`Link`、`Spinner`、`Input`、`Textarea`、`Checkbox`、`Radio`、`Switch`、`Tag`、`Divider`。
- 共享基础设施 `_overlay.ts`（`computeOverlayPosition` / `focusableIn` / `trapFocus` / `lockScroll`）及测试。
- `scripts/verify.mjs` 第 7 项：组件样式不得出现字面色值、手写阴影、未走变量的字面尺寸、未定义变量；`style.css` 必须引入全部组件 CSS；主题文件过期会告警。阴影只允许 `box-shadow: var(--elevation-sm|md|lg)`。
- 文档与 CI：README / SKILL.md / AGENTS.md 已同步；`.github/workflows/ci.yml` 已新增（尚未在 GitHub 上实跑）。

### 阶段 C：按 antd 清单批量扩展（任务 #6 已完成，#7 进行中）
**共享基础设施（全部完成，23 个用例通过）**：
- `src/components/_hooks.ts`：`useControllableState`、`useRovingFocus`（含方向键循环、Home/End、800ms 连续输入 typeahead）+ `_hooks.test.tsx`。
- `src/components/_floating.tsx` + `_floating.css`：`Portal`、`Floating`（定位/翻转/贴边收齐、Esc 与点击外部关闭、嵌套同根识别、焦点回归）、`useModalLayer`（滚动锁、焦点锁、Esc）+ `_floating.test.tsx`。
- `src/components/Icon/Icon.tsx` + `icon.css`：42 个 24 网格、1px 线描图标，`size` sm 16 / md 20 / lg 24，默认 `aria-hidden`，带 `aria-label` 时成为 `role="img"`。
- `src/index.ts` 已导出 `Icon` / `IconProps` / `IconName`。
- 本轮修掉的真实缺陷：**`useModalLayer` 的副作用在 `Portal` 面板挂载前就执行**，导致 `panelRef.current` 为 null、滚动锁与焦点锁被静默跳过。已改为由钩子返回回调引用 `panelRef` 挂到面板上，在节点真正挂载后再启动锁。

**第一批展示组件（任务 #7，已完成）**：
- `Typography`（Title / Text / Paragraph / Code / Mark / CopyButton）：六档字号、语义色、strong/underline/delete/mark、行内 code、复制按钮（写剪贴板 + 文字反馈 + `copyable={{ text }}` 指定复制内容）。
- `Space`（gap 阶梯 2xs–xl、direction、wrap、split 分隔内容；包装层 `display: contents` 参与父 flex gap）、`Row` / `Col`（12 列 + gutter 阶梯 xs–xl）、`Layout`（Header / Sider / Content / Footer，子级含 Sider 时自动 `--has-sider`，可显式覆盖）。
- `Avatar`（sm/md/lg、无图首字、图片 onError 回退、状态圆点 aria-hidden）+ `AvatarGroup`（默认 max 4、超出折叠 `+N` 等宽计数、size 注入未指定 size 的子头像）。
- `Badge`（圆点 `role="img"` + `dotLabel`；计数 0 隐藏 / 1–99 直显 / 99+ 截断 / `showZero` / `overflow` 可调；带宿主时偏移 8 叠右上角，无宿主独立渲染）。
- `Card`（title / cover 16:9 / pad 三档 / actions 最多 3 个；`onClick` 时整卡 `role="button"` + tabindex + Enter/Space 触发 + hover 描边加深）。
- `Alert`（info/success/warning/danger，左 2px 状态竖线 + 20px 状态图标；`urgent` 用 `role="alert"` 否则 `role="status"`；closable 点击整条消失并回调）。
- `Empty`（no-data / no-results / no-permission 三场景默认文案 + 48px 1px 线描图形：文档框 / 放大镜 / 挂锁；标题带 heading 语义；action 插槽）。
- `Kbd`（1px 边、0 圆角、等宽 12px 键帽）。
- grid.css 补充了 Space gap 阶梯 / Row gutter 阶梯 / `.ax-space__item { display: contents }` 修饰类；新增 avatar / badge / card / alert / empty / kbd 六个 CSS，均已登记 `src/styles/style.css`，组件已在 `src/index.ts` 导出。

### 阶段 D：数据展示与导航类（任务 #8，已完成）

- **导航**：`Tabs`（roving tabindex 左右键漫游跳过禁用项、底线 scaleX 220ms、tabpanel 以 id 关联 + hidden 切换）、`Breadcrumb`（>4 级折叠为「…」展开按钮、当前页 `aria-current="page"` 不可点）、`Pagination`（总数/页码/每页条数/跳转四段式 + 16px 竖线分隔、>7 页折叠为 首末 + 当前 ±1、跳转输入 48px 等宽回车跳页、每页条数变化回第 1 页）。
- **数据展示**：`List`（items API，行内操作 ≤2 截断、danger 操作、href 链接）、`Accordion`（单开语义、`aria-expanded`/`aria-controls`/`region` 关联、disabled 项、受控传 null 编程收起）、`Steps`（current 推导状态、显式 status 覆盖、error 空心 danger、>4 步自动转纵向、`aria-current="step"`）、`Progress`（线形 2px 方角 / 环形 64px pathLength=100 实现 12 点起顺时针 / 不确定 1px 线段平移，stage 优先于百分比，reduced-motion 停动画）、`Skeleton`（lines / avatar 组合骨架、呼吸 1.2s、reduced-motion 静止）、`Statistic`（28px 等宽数值、precision、趋势强制带「上升 / 下降」文字）、`Timeline`（三态以实心/空心中点/空节点区分不只靠颜色、时间戳等宽）、`Descriptions`（dl/dt/dd、bordered 变体键列 72 + 单元格 8×20、窄屏一列）、`Result`（success/error/404/no-permission 四态图形、主次操作、stacked 纵向 1px 线分隔）。
- recipes/song-aesthetic.css 追加了上述组件的字面取值变量（竖线 16 / 跳转 48 / 节点 20 / 轨道 2 / 环 64 / 骨架 12·16·1.2s / Result 480·48 / Descriptions 72·8·20 / Timeline 8）；主题已重新生成。
- 12 个新 CSS（tabs / breadcrumb / pagination / list / accordion / steps / progress / skeleton / statistic / timeline / descriptions / result）均已登记 `style.css`，组件全部在 `index.ts` 导出。
- **测试基建发现**：当前 @testing-library/dom 版本对 `hidden` 属性元素的 role 查询一律排除（`hidden: true` 也不生效）——Tabs / Accordion 的收起面板断言改用 DOM 序号查询（`querySelectorAll("[role='tabpanel'/'region']")`），后续写同类组件时注意。
- **Table 本批未做**：规范要求虚拟滚动、固定列渐隐遮罩、树数据、列设置持久化等，复杂度高，留待单独批次。

### 阶段 E：浮层类（任务 #9，已完成）

- **锚点浮层（Floating 复用）**：`Dropdown`（role=menu + 上下键漫游、危险项 1px 线隔离、elevation-lg）、`Tooltip`（墨色底 + 底部 4px 箭头、悬停/聚焦显示、`returnFocus=false`）、`Popover`（title 可选、aria-labelledby/label 双模）、`Popconfirm`（默认焦点在取消、danger 确认形态）。
- **下拉与导航**：`Select`（下划线触发器 + 箭头 180°、单/多选、多选弱化标签可移除 +「+ 添加」+ >3 折叠 +N、matchWidth、roving）、`Menu`（220 宽、分组标题、选中三层信号 = 2px action 线 + surface-muted 底 + 图标文字转 action、子级面板嵌套（≤2 层），第三级行内展开、compact 项高 32）。
- **模态层（useModalLayer 复用）**：`Modal`（480 宽、32 内边距、遮罩 scrim、确认形态 24px 圆形「？」徽章 + danger 变体、footer 插槽）、`Drawer`（400 宽、left/right 双向、非贴边侧 2px 圆角、关闭按钮/Esc/遮罩三路径）。
- **轻反馈（Portal 直渲染）**：`Toast`（底部居中、4s 自动消失、只做透明度、role=status）、`Notification`（共享右上堆叠容器 `#ax-notification-stack`、360 宽、状态圆点并入标题行、8s 或手动关闭）。
- recipes/song-aesthetic.css 追加浮层字面取值变量（dropdown-min 120 / tooltip 240·4 / popconfirm-max 280 / select-min 160·tag 24·line 1 / menu 220·line 2 / modal 480·badge 24 / drawer 400 / notification 360·dot 8）；主题已重新生成。
- **基础设施扩展**：`Floating` 新增 `returnFocus` 开关（悬停型浮层关闭时不抢焦点——修复 Tooltip 关闭后 focus 事件重新触发显示的 bug）。
- 10 个新 CSS（dropdown / tooltip / popover / popconfirm / select / menu / modal / drawer / toast / notification）均已登记 `style.css`，组件全部在 `index.ts` 导出。
- **测试注意**：React 合成 `onMouseLeave` 由原生 `mouseout` 派生（`fireEvent.mouseLeave` 无效）；`useControllableState` 的 onChange 是 `(next, prev)` 双参数（断言需带第二参）；userEvent 的 fake-timers 场景会挂起，定时器用例拆开写。
- **Table / DatePicker / Cascader / TreeSelect 未做**，留待表单批或单独批次。

## 3. 当前任务断点（精确）

**任务 #8「数据展示与导航类」已完成**（12 个组件落地，见阶段 D；Table 除外，理由见上）。

**任务 #9「浮层类」已完成**（10 个组件落地，见阶段 E）。

**任务 #10「表单与选择类」已完成**（9 个组件：Segmented、Rate、Slider、InputNumber、Search、AutoComplete、Upload、Form、FormGroup；见阶段 F）。

**任务 #11「联调与文档同步」已完成**（playground 全量联调 + README/PROGRESS 同步，见阶段 G）。

**复杂控件批次（无编号，已完成，见阶段 H）**：Calendar / DatePicker、Tree / TreeSelect、Cascader、Transfer、Table。

**其余已登记组件批次（无编号，已完成，见阶段 I）**：Anchor、Carousel、Image、TimePicker。

**规范 58 类契约已全部实现**（BackTop / FloatButton / Banner 见阶段 J）。

**剩余待办（无任务编号，按需开工）**：
- 极简风格主题；npm 发布。
- 有浏览器环境时：`npm run react:dev` 对 playground 做深浅两套人工视觉抽测（本次无头 Chrome 在沙箱内崩溃，未做成）。

**规范未登记、本轮不做的 antd 组件**：ColorPicker、Mentions、QRCode、Splitter、Watermark、Tour、Masonry、Listy 等——按项目「组件增废流程」不能凭空发明取值，如要新增须先在 `references/components.md` 与 `styles/song-aesthetic/style.md` 登记。

## 4. 继续开发时必须遵守的约定

1. **取值唯一来源**是 `styles/song-aesthetic/style.md` 的组件表（尺寸阶梯与状态表在前）；结构与无障碍看 `references/components.md`。不写字面取值。
2. **组件样式只引用语义 token**（`--color-*`、`--space-*`、`--text-*`、`--size-*`、`--z-*`、`--motion-*` 等）或 `recipes/song-aesthetic.css` 里的组件变量；组件表里无法用 token 表达的取值（如 8px 状态圆点、16px 徽标高）加到 recipes 文件，再 `npm run react:themes` 重新生成。
3. **组件目录三件套**：`src/components/<Name>/` 下放实现 + 样式 + 测试；每写一个 CSS 必须在 `src/styles/style.css` 加一行 `@import`，每导出一个组件在 `src/index.ts` 登记，否则 `verify` 会报错。
4. **命名**：`ax-` BEM 前缀、`is-*` 状态类、`size` / `variant` 属性、`onXxx` 回调；颜色语义不单独拆 `tone`，直接用规范变体名（如 Button 的 `primary | secondary | ghost | danger`）。
5. **浮层统一复用 `_floating.tsx` / `useModalLayer` / `_overlay.ts`**，不要各自实现定位、Esc 或焦点锁。层级只用 `var(--z-*)`；阴影只用 `var(--elevation-*)`。
6. **每完成一个小批次的固定检查顺序**（全部须 0 退出）：
   ```bash
   npm run react:themes        # 改过 recipes 时
   node scripts/verify.mjs     # 0 errors, 0 warnings
   npm run react:typecheck
   npm run react:test
   npm run react:build         # 含入口自检
   ```

## 5. 环境备忘与已知问题

- **Node 版本**：规范校验只需 Node ≥ 18、零依赖；开发组件库需 `^22.22.2 || ^24.15.0 || >=26`（jsdom 的要求）。当前机器 Node 22.23.4。
- **视觉抽测方法**：用构建产物服务端渲染成静态页（深浅各一份），以无头 Chrome 截图；当前环境需 `--no-sandbox`，否则退出码 133。半选复选框在静态快照里显示为空框属正常（原生 DOM 属性无法序列化，已有单测覆盖）。
- **规范源的小缺口（未擅自修改）**：`styles/song-aesthetic/preview/theme.css` 只在深色块声明了 `color-scheme: dark`，浅色 `:root` 缺 `color-scheme: light`。系统深色外观而页面切到浅色主题时，原生控件仍按深色绘制，预览站也受影响。是否补上待用户决定。
- **未提交**：所有改动都在工作区；下一账号如需保留，先 `git status` 核对再提交。
- **CI 未实跑**：`.github/workflows/ci.yml` 只在本地按相同顺序验证过，尚未推送到 GitHub 验证。

## 6. 交接前最后核对结果

| 检查 | 结果 |
|---|---|
| `npm run react:themes` | 已重新生成（recipes 追加了任务 #10 表单组件变量） |
| `node scripts/verify.mjs` | 0 errors, 0 warnings |
| `npm run react:typecheck` | 通过 |
| `npm run react:test` | 51 个文件 / 331 个用例全部通过 |
| `npm run react:build` | 通过，入口自检通过 |

### 阶段 F：表单与选择类（任务 #10，已完成）

- `Segmented`（2–5 项同宽、1px 边容器、选中 action 填充 + on-action、roving 键漫游）、`Rate`（5 线描图形 + 文字结果、←/→ 调整）、`Slider`（44 命中区、2px 轨道、16px 滑钮、48 等宽当前值、分档刻度、Home/End）、`InputNumber`（步进边界禁用、精度/步长）。
- `Search`（下划线/方框 + 放大镜 + 清除、300ms 防抖、空结果 role=status）、`AutoComplete`（匹配段 500 字重、上下键 + Enter 回填、禁用跳过）。
- `Upload`（拖拽区 1px 虚线 + 2px 圆角、成功/失败状态 + 重试）、`Form`（单列优先、≥768 两列、字段 20 分组 32、提交校验 + 滚动聚焦首个错误）、`FormGroup`。
- 修复 `Input` 真 a11y 缺陷：suffix 包装层不再 `aria-hidden`（可能含交互控件）；Rate/Segmented 的 onChange 统一 (next, prev) 双参数。
- recipes 追加表单字面取值变量（rate 24 / slider hit 44·track 2·knob 16·value 48·min 200 / input-number 96 / autocomplete 200）；主题已重新生成。

### 阶段 G：联调与文档同步（任务 #11，已完成）

- `dev/main.tsx` playground 全量重写：渲染全部 53 个导出组件的变体与状态（含 OverlaySection / FeedbackSection 的交互态），`react:typecheck` 0 错误；联调中发现并补上 `InputNumber / Segmented / Rate / Slider` 漏登记 `index.ts` 的缺口。
- README 同步：「已实现」改为 53 个导出分组清单、「尚未实现」更新为剩余复杂控件、Roadmap 勾选浮层与表单两批、目录注释更新。
- 视觉抽测尝试：无头 Chrome 在本机沙箱网络服务崩溃，深浅截图未做成；以 typecheck + 331 用例 + build 入口自检替代，待有浏览器环境时用 `npm run react:dev` 补人工抽测。

### 阶段 H：复杂控件批次（无编号，已完成）

- `Calendar`（月视图 7 列、今天描边、选中 action 填充、事件点 4px、←→↑↓/Home/End/PageUp·Down 键盘、disabledDate 可读不可选；`_date.ts` 最小日期工具）+ `DatePicker`（手输 + Floating 月历面板、Enter/Esc、aria-expanded/haspopup）。
- `Tree`（扁平渲染 + aria-level、缩进 24/层、展开箭头为可访问按钮、checkable 父子联动 + 半选 mixed、上下/左右/Enter 键盘）；`TreeSelect`（树面板复用 Tree、触发器回显祖先路径弱化）；`Cascader`（分列面板、activeKey 驱动列展开、已选路径可视化、左右切列）。
- `Transfer`（双栏 listbox、勾选 → 移动按钮边界禁用、表头 12px 计数 aria-live、禁用项不可移、窄屏上下布局）。
- `Table`（表头 12px 大写 sticky、行高 64/48、数字右对齐等宽、排序 aria-sort 三态、行选择全选半选、空态保留表头、树数据缩进 24/层 + aria-expanded、>100 行虚拟滚动 + 恒定行高占位、列设置显示隐藏持久化 localStorage + onSettingsChange 提示、固定列 sticky 双层 z：表头 overlay / 单元格 sticky）。
- recipes 追加复杂控件字面取值（calendar 44·dot 4 / datepicker 176 / tree-select·cascader 320·160 / transfer 200·280 / table 64·48·480·64）；主题已重新生成。
- playground 补 ComplexSection 全量渲染七个新组件。

### 阶段 I：其余已登记组件（无编号，已完成）

- `Anchor`（侧边目录两级、滚动联动高亮取偏移线以上最后区块、当前项 action 文字 + 1px 左边线恒占位防位移、点击平滑滚动尊重 reduced-motion、`aria-current`；条目点击区经 `ax-hit-area` 外扩 44）。
- `Carousel`（固定比例容器 16:9、translateX 轨道、指示点 4px 当前 action、左右箭头 + 键盘 ←→、`interval` 底线 5000ms 且提供暂停按钮、reduced-motion 强制关自动播放并去位移过渡、单张不渲染控件、幻灯片 `aria-roledescription` + `aria-hidden` 双信号）。
- `Image`（固定比例容器防抖动、加载占位、失败 = 同比例 1px 虚线框 + 「加载失败 · 点击重试」整块可点、`alt` 必填、点击原图弹 Modal 预览、`preview` 可关）。
- `TimePicker`（手输 + Floating 时/分双列面板、列宽 64 / 高 320、选中 action 文字 + 左 1px 竖线、列内 ↑↓/Home/End 漫游、Enter 规范化提交手输、Esc 关闭、`minuteStep` 间隔、onChange (next, prev) 双参数）。
- recipes 追加：carousel dot 4 / ratio 16:9、image ratio 16:9、timepicker 176·64·320；主题已重新生成。
- playground 新增 MediaSection 渲染四组件（Anchor 挂三个真实锚点块、成功图与必然失败图并排）。
- 测试教训复用：jsdom 无 `scrollIntoView`（beforeEach 手动挂桩、afterEach 删除）；`getByText` 命中最内层内容元素，容器断言用 `closest("[role='group']")`；时/分双列同名 option 须用 `within(listbox)` 限定作用域。
- 基线：verify 0 errors、typecheck 0 错误、**62 文件 / 384 用例全过**、build + 入口自检通过。改动仍未提交 git。

### 阶段 J：规范收官三组件（无编号，已完成）

- `BackTop`（40px 方框按钮 + 上箭头、滚动 > 400px 出现且 `visibilityHeight` 可调、固定右下 24、出现/消失只做透明度 + aria-hidden/tabindex 同步、点击平滑回顶尊重 reduced-motion）。
- `FloatButton`（48px action 底反色图标方按钮、五态同 Button、可选 8px danger 圆点徽标、固定右下 BackTop 上方 56）+ `FloatButtonGroup`（纵向堆叠固定角落，组内按钮转 static，同屏 ≤ 1 组）。
- `Banner`（页面顶部全宽、16px 四态状态图标 + 文案 + 操作插槽、内边距 12×20、1px 下边线、closable 关闭 + `storageKey` 偏好 localStorage 持久化、`urgent` 转 role="alert" 否则 status）。
- recipes 追加 backtop-inset 24 / floatbutton-gap 56；主题已重新生成。
- playground 新增 AffixSection（三条 Banner 变体 + BackTop + FloatButtonGroup 悬浮演示）。
- 测试教训复现：aria-hidden 元素 role 查询一律排除，BackTop 隐藏态断言用 DOM 查询。
- 基线：verify 0 errors、typecheck 0 错误、**65 文件 / 396 用例全过**、build + 入口自检通过。**规范 58 类组件契约至此全部覆盖**（68 个导出）。改动仍未提交 git。

### 组件按需引入（2026-12-31，已完成）

**结论**：可行，且不改任何组件源码、不破坏原有「根入口 + 全量 style.css」用法；JS 与 CSS 都支持按需。

- **构建改造（`vite.config.ts`）**：库构建从「单文件打包」改为 `preserveModules`（保留 `src/` 模块结构，输出 `dist/index.js` + `dist/components/**/*.js` + `dist/utils.js` / `dist/theme.js` / `dist/vite.js`）；`treeshake: false` 让每个模块完整保留、把摇树交给使用方打包器；`preserveEntrySignatures: "strict"` 必须加——否则 Rolldown 会把入口 barrel 的 re-export 当成未使用导出整个摇空。全量 `style.css` 与 `themes/song-aesthetic.css` 仍作为独立入口产出（`cssMinify: true`，体积与改造前一致）。
- **组件子路径（`scripts/build-entries.mjs`，构建时生成，不改源码）**：解析 `src/index.ts` 的组件导出，为 76 个导出组件生成 `dist/<Name>/index.js`（只 re-export 该组件到保留模块）、`index.d.ts`（`export * from` 该模块，带出组件与 Props 类型）、`style.css`（`base.css` + 源码相对 import 图上的 CSS 闭包，按 `style.css` 登记顺序排列，lightningcss 压缩）。CSS 依赖闭包自动带上 Spinner / Field / Icon / _floating 等；目录唯一 CSS 自动归属，DatePicker 目录两份 CSS 在脚本 `special` 表显式映射。
- **exports 映射**：新增 `./vite`（插件）、`./*`（→ `dist/*/index.js`，带 types）、`./*/style.css`（→ `dist/*/style.css`）；原有 `.`、`./style.css`、`./themes/*`、`./package.json` 不变。Node 精确键优先于通配键，`@weui-skill/react/Button`、`@weui-skill/react/Button/style.css`、`@weui-skill/react/vite` 解析均已实测。
- **Vite 自动按需插件（`src/vite.ts` → `dist/vite.js`）**：`weuiReactStyles()` 的 `transform` 扫描源码里的根入口具名 import/export 与逐组件子路径 import，通过 `this.resolve` 判断是否是组件样式后注入 `import "@weui-skill/react/<Name>/style.css"`；跳过 `import type`、内联 `type` 说明符、别名取原名、非组件导出（applyTheme 等）不注入。不注入主题（主题风格可选，需入口引入一次）。`src/vite.test.ts` 3 个单测覆盖。
- **设计取舍**：走「JS 不 import CSS + 独立样式子路径 / 插件注入」，而不是「组件 JS 里 import CSS」。后者虽能零配置，但纯 Node/SSR 直接导入会因 CSS 加载报错，且与全量 style.css 并用会重复样式；现在 `node -e "import('@weui-skill/react/Button')"` 可正常加载，使用方便。
- **实测（独立 Vite 消费者工程，react-dom 基线 217.58 kB / 68.04 kB gzip）**：
  - 根入口具名导入 Button：JS 219.16 kB（较改造前单文件产物 225.30 kB 小，模块保留后 tree-shaking 更彻底）。
  - 插件自动按需 / 子路径按需 Button：CSS 11.32 kB（3.18 gzip，含主题 6.1 kB + base + button + spinner），全量 style.css 为 114.15 kB（15.63 gzip）。
  - 子路径按需 Button + Table：CSS 19.42 kB（4.53 gzip），JS 236.83 kB；产物中不含未用到组件的类名与代码。
  - 旧写法（根入口 + style.css）产物与改造前一致（CSS 114.15 kB，JS 因 tree-shaking 更优 219.16 kB），完全向后兼容。
  - TypeScript（moduleResolution bundler）子路径类型解析、Node 原生 ESM 直接 import 子路径模块（无 CSS 加载错误）均通过。
- **改动文件**：`vite.config.ts`、`package.json`（exports / build 脚本 / lightningcss devDependency）、新增 `scripts/build-entries.mjs`、`src/vite.ts`、`src/vite.test.ts`、`README.md`、`docs/pages/QuickStart.tsx`。
- **验证**：verify 0 errors / 0 warnings；typecheck 0 错误；全量单测 460 通过（含新增 3 个插件用例）；`npm run build` 通过（入口自检通过）。
- **注意**：根 `package.json` 的 `sideEffects` 仍只需 `["*.css"]`（组件 JS 纯 ESM）；新增导出组件时无需额外操作（脚本自动生成），但组件目录若有多个 CSS 需在 `build-entries.mjs` 的 `special` 表登记；`lightningcss` 已显式加入 devDependencies（之前仅由 vite 传递依赖）。

### 按需引入健壮性优化（2026-12-31）

- **插件语句级解析（`src/vite.ts`）**：不再用逐条正则，而是按「from 关键字向前找最近的 import/export 关键字」取整条子句——跨行具名引入、别名、再导出都能识别；`import type` / `export type` 与纯 type 说明符（含子路径 `import type { ButtonProps } from "@weui-skill/react/Button"`）不再误注入样式（旧实现子路径 type-only 会注入）。
- **CSS 闭包扫描（`scripts/build-entries.mjs`）**：`collectCss` 从逐行正则改为语句级扫描——跨行 `import { … } from "./X"` 不再漏依赖（源码里现有 7 处跨行相对 import 之前纯属目标无 CSS 才没出事）；跳过纯 type 依赖；直接 `import "./x.css"` 也计入闭包。重建后 76 个组件 `style.css` 哈希与改前逐字节一致。
- **入口自检强化（`scripts/check-exports.mjs`）**：新增按需入口自检——逐个导出组件校验 `dist/<Name>/{index.js,index.d.ts,style.css}` 存在非空，并校验 `index.js`/`index.d.ts` 引用的保留模块真实存在（`./*` 通配只查目录非空，发现不了个别组件入口缺失）。负向验证：临时删 `dist/Button/style.css` → 自检 exit 1。
- **验证**：`src/vite.test.ts` 4 例（新增跨行/再导出/纯 type 用例）；全量 67 文件 / 461 用例通过；verify 0/0；typecheck 0 错；build + 入口自检通过；消费端实测纯类型子路径引入 CSS 仅主题 6.19 kB（不再含 ax-button）。
- 顺手清理工作区根目录遗留的 `.vite` 缓存目录。

### 按需插件 sourcemap 行号偏移修复（2026-12-31）

- `src/vite.ts` 注入样式 import 原返回 `map: null`，Vite 不知道代码行数变了，报错行号整体偏移且映射丢失。
- 改为 `prependLines` 生成**逐列 identity sourcemap**：注入的 N 行无映射，原文每个字符 (行, 列) 映射到生成结果偏移 N 行的同列（不能只标行首——上游 esbuild/Svelte 的映射常不在列 0，只标行首会让上游映射在合并时整段被丢）。上游 map 仍交由 Vite 合并。
- 实测（dev server `transformRequest` + trace-mapping 解码）：`_jsxDEV(Button` 生成行 7 正确反查到原文第 4 行第 52 列。单测增到 5 例（含逐列映射解码校验、1 行/2 行注入偏移变化）。全量 67 文件 / 462 用例通过，verify 0/0、typecheck 0 错、build + 入口自检通过。

### 映射保留回归校验（2026-12-31）

- `src/vite.test.ts` 新增「经真实 Vite 管线合并后不丢上游映射」用例：用 `createServer` 启动真实 Vite dev 管线，前置假编译器插件产出**只在高列有映射**的 map（`AAAA;OACO`），断言合并后生成代码里 `render(Button)` 的 `Button` 列仍映射回原文件第 2 行第 8 列（0 基 line 1 col 7）。插件若退化为行首映射，该用例失败（已负向验证）。
- 该用例文件改用 `// @vitest-environment node`（插件是构建期 Node 代码；也避免 Svelte 仓 jsdom 下 `setTimeout().unref` 报错）。测试数 67 文件 / 463 用例；typecheck 0 错。

### 依赖组件样式遗漏审计（2026-12-31）

- 审计全部 63 个组件目录的跨目录依赖（语句级 import/export 扫描，跳过 type-only）与 76 个导出组件 `dist/<Name>/style.css` 的实际内容：**34 个组件依赖其他组件**（Icon 26 处、_floating 多处、Button/Field/Spinner/Modal/Dropdown/Input/Tree/Calendar/Skeleton 等），用「跨全部组件 CSS 唯一的类名标记」逐个核对，**0 缺失**（base、按需 _floating、闭包内每个目录、自身 css 均命中；DatePicker 目录两份 css 按导出组件分别核对）。
- 真实消费者构建复核：用 vite + `weuiReactStyles()` 插件从根入口 `import { X } from "@weui-skill/react"` 逐个构建 34 个有依赖组件，产物 CSS 依赖样式全部齐全（34/34）；dist JS 相对导入 0 悬空；类名交叉使用检查（直接写其他组件类名而不 import）无发现。
- **回归加固**：`scripts/check-exports.mjs` 新增「按需样式依赖闭包」自检——逐导出组件按源码重算依赖闭包，校验 `dist/<Name>/style.css` 含闭包内全部组件样式标记 + `_floating`（按需）+ base；负向验证：临时抹掉 `dist/Image/style.css` 的 Spinner 样式 → 自检 exit 1 并报 `缺少依赖样式：Spinner/spinner.css`，恢复后通过。`npm run build` 全流程通过（76 个按需入口，依赖闭包完整）。
