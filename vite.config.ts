/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { join, dirname } from "node:path";

const root = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  // 开发时打开 dev/index.html（playground）；库构建由下方 rollupOptions 指定入口
  root: join(root, "dev"),
  publicDir: false,

  plugins: [react()],

  build: {
    // 类型声明由 tsc -p tsconfig.build.json 另行生成，不依赖插件
    outDir: join(root, "dist"),
    emptyOutDir: true,
    sourcemap: true,
    // 产物保留源码模块结构（dist/components/<Dir>/<File>.js），按需引入才有稳定的子路径
    minify: false,
    cssMinify: true,
    // 按入口拆分 CSS：style.css（全量组件样式）与 themes/*.css（主题）各自成文件
    cssCodeSplit: true,
    rollupOptions: {
      input: {
        index: join(root, "src/index.ts"),
        vite: join(root, "src/vite.ts"),
        style: join(root, "src/styles/style.css"),
        "themes/song-aesthetic": join(root, "src/styles/themes/song-aesthetic.css"),
        "themes/minimal": join(root, "src/styles/themes/minimal.css"),
      },
      // 库产物不预摇树：保留每个模块的完整导出，交给使用方打包器按需 tree-shaking
      treeshake: false,
      // 必须 strict：否则 preserveModules 下入口 barrel 的 re-export 会被当成未使用导出摇掉
      preserveEntrySignatures: "strict",
      // 组件自身不 import 样式：使用方引入 style.css（全量）或按需样式（见 scripts/build-entries.mjs）
      // @weui-skill/core 为运行时依赖（三库共用内核），不折进产物，由使用方安装
      external: ["react", "react/jsx-runtime", "react-dom", "@weui-skill/core"],
      output: {
        format: "es",
        preserveModules: true,
        preserveModulesRoot: join(root, "src"),
        entryFileNames: "[name].js",
        assetFileNames: "[name][extname]",
      },
    },
  },

  test: {
    // vite root 是 dev/（playground），测试以包目录为根
    root,
    environment: "jsdom",
    setupFiles: [join(root, "vitest.setup.ts")],
    css: false,
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
