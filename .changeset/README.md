# Changesets

发布流程（每个仓库独立执行）：

1. **提变更**：`npx changeset` —— 交互式选择包、bump 类型（patch/minor/major）、写变更描述，生成 `.changeset/*.md`
2. **版本 + CHANGELOG**：`npm run version`（= `changeset version`）—— 消费变更文件，bump package.json 版本，生成/更新 CHANGELOG.md，删除已消费的变更文件；此时把产生的改动提交
3. **发布**：`npm run release` —— 先构建产物，再 `changeset publish`（npm publish）。`prepack` 钩子会把 `file:../WeUI-*` 依赖自动改写为 `^当前版本` 写入 tarball，`postpack` 自动还原工作区，无需手工干预
4. **推送 tag**：`npm run release` 会为每个发布的包打 git tag（vX.Y.Z），记得 `git push --follow-tags`

注意：
- `@weui-skill/core` / `@weui-skill/styles` 版本升级后，三库发布时 prepack 会自动从源仓库 package.json 读取最新版本生成依赖范围，无需手动同步
- 需要先 `npm login` 并确认 npm 上存在 `@weui-skill` scope 权限
