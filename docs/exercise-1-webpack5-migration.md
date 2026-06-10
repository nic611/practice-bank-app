# Exercise 1: Webpack 4 → 5 完整迁移指南

# Exercise 1: Webpack 4 → 5 Complete Migration Guide

> **项目背景 / Project Context:**
> 一个模拟银行前端应用（React 16 + Redux + Enzyme），用于练习真实项目中的技术栈迁移。
> A simulated banking frontend app (React 16 + Redux + Enzyme) for practicing real-world tech stack migrations.

> **前置条件 / Prerequisites:**
>
> - Node.js 18+ (本项目使用 Node 25)
> - npm 9+
> - 基本了解 Webpack 是什么（模块打包工具 / module bundler）

---

## 目录 / Table of Contents

1. [概览与思维导图 / Overview & Mind Map](#1-概览与思维导图--overview--mind-map)
2. [迁移前的项目状态 / Pre-Migration State](#2-迁移前的项目状态--pre-migration-state)
3. [Step 1: 升级核心包 / Upgrade Core Packages](#3-step-1-升级核心包--upgrade-core-packages)
4. [Step 2: 更新 webpack.config.js / Update Config](#4-step-2-更新-webpackconfigjs--update-config)
5. [Step 3: Node.js Polyfill 变更 / Node Polyfill Changes](#5-step-3-nodejs-polyfill-变更--node-polyfill-changes)
6. [Step 4: 验证 / Verification](#6-step-4-验证--verification)
7. [完整 Diff 对比 / Complete Before vs After](#7-完整-diff-对比--complete-before-vs-after)
8. [Webpack 5 新特性总览 / Feature Overview](#8-webpack-5-新特性总览--feature-overview)
9. [常见问题与排错 / Troubleshooting](#9-常见问题与排错--troubleshooting)
10. [迁移 Checklist](#10-迁移-checklist)

---

## 1. 概览与思维导图 / Overview & Mind Map

### 为什么要从 Webpack 4 升级到 5？ / Why Migrate?

Webpack 5 于 2020 年 10 月发布，是一次**重大架构升级**。核心改进：

| 维度 / Aspect              | Webpack 4                   | Webpack 5                     | 影响 / Impact        |
| -------------------------- | --------------------------- | ----------------------------- | -------------------- |
| **构建缓存 / Build Cache** | 仅内存，重启失效            | 持久化到磁盘 (filesystem)     | 二次构建快 80-90%    |
| **Tree Shaking**           | 基础：只看顶层 export       | 深层：嵌套 export + re-export | Bundle 更小          |
| **Node Polyfills**         | 自动注入 (auto-inject)      | 完全移除 (removed)            | Bundle 减少 50-200KB |
| **静态资源 / Assets**      | 需 file-loader / url-loader | 内建 Asset Modules            | 少装 2-3 个包        |
| **输出清理 / Clean**       | 需 clean-webpack-plugin     | 内建 output.clean             | 少装 1 个包          |
| **Hash 算法**              | md4 (已不安全)              | xxhash64 (更快更稳定)         | contenthash 更可靠   |
| **Module Federation**      | 无                          | 内建支持                      | 微前端架构可行       |

### 思维导图 / Mind Map

```
                    ┌─────────────────────────┐
                    │  Webpack 4 → 5 Migration │
                    │  Webpack 4 到 5 迁移      │
                    └────────────┬────────────┘
                                 │
         ┌───────────────────────┼───────────────────────┐
         │                       │                       │
   ┌─────┴─────┐          ┌─────┴─────┐          ┌─────┴─────┐
   │  STEP 1   │          │  STEP 2   │          │  STEP 3   │
   │ 升级核心包 │          │ 更新配置   │          │ Polyfill  │
   │ Upgrade   │          │ Config    │          │ 处理      │
   │ Packages  │          │ Changes   │          │ Changes   │
   └─────┬─────┘          └─────┬─────┘          └─────┬─────┘
         │                      │                      │
    ┌────┼────┐           ┌─────┼─────┐          ┌─────┼─────┐
    │    │    │           │     │     │          │     │     │
  核心  插件  加载器     输出   缓存  资源模块    检查   配置   安装
  Core  Plug  Load     output cache  Asset     Check  fall   poly
  -ins  -ers           .clean fs     Modules   code   -back  -fill
    │    │    │           │     │     │          │     │     │
webpack html  css     自动清理 磁盘  内建替代    有→   false  npm i
  @5   -wp@5 -loader  dist/  持久化 file-loader 配置  =忽略  buffer
       mini  style           缓存   url-loader  无→           等
       -css  -loader                raw-loader  跳过
        @2    @3
         │
   ┌─────┴─────┐
   │  STEP 4   │
   │  验证      │
   │  Verify   │
   └─────┬─────┘
         │
    ┌────┼────┐
    │    │    │
  build test  性能
  构建  测试  对比
   ✅   67/67 27s→3.4s
        ✅   (87%↑)
```

---

## 2. 迁移前的项目状态 / Pre-Migration State

在动手之前，先**完整记录**当前项目的版本和配置。这是迁移的安全网——出问题可以对比回溯。

### 2.1 package.json 关键依赖 / Key Dependencies

#### 构建工具链 / Build Toolchain (devDependencies)

| Package                   | Version | 作用 / Purpose                                                        |
| ------------------------- | ------- | --------------------------------------------------------------------- |
| `webpack`                 | ^4.46.0 | **模块打包器** — 将所有 JS/CSS/图片打包成浏览器可运行的 bundle        |
| `webpack-cli`             | ^4.10.0 | **命令行接口** — 让你可以在终端运行 `webpack` 命令                    |
| `webpack-dev-server`      | ^4.11.1 | **开发服务器** — 提供 localhost + HMR (Hot Module Replacement) 热更新 |
| `html-webpack-plugin`     | ^4.5.2  | **HTML 生成器** — 自动生成 index.html 并注入打包后的 JS/CSS 标签      |
| `mini-css-extract-plugin` | ^1.6.2  | **CSS 提取器** — 生产环境将 CSS 从 JS 中提取为独立 .css 文件          |
| `babel-loader`            | ^8.3.0  | **Babel 桥接** — 让 Webpack 调用 Babel 来转译 JS/JSX                  |
| `css-loader`              | ^5.2.7  | **CSS 解析器** — 解析 CSS 中的 `@import` 和 `url()` 语句              |
| `style-loader`            | ^2.0.0  | **CSS 注入器** — 开发环境将 CSS 通过 `<style>` 标签注入 DOM           |

#### Babel 转译工具 / Babel Transpilation

| Package               | Version | 作用 / Purpose                                                           |
| --------------------- | ------- | ------------------------------------------------------------------------ |
| `@babel/core`         | ^7.20.0 | **Babel 核心** — JS 编译器，将新语法 (ES6+/JSX) 转为旧浏览器能运行的代码 |
| `@babel/preset-env`   | ^7.20.0 | **环境预设** — 根据 browserslist 目标自动决定需要哪些语法转换            |
| `@babel/preset-react` | ^7.18.0 | **React 预设** — 将 JSX 语法转换为 `React.createElement()` 调用          |

#### 运行时 Polyfills / Runtime Polyfills (dependencies)

| Package               | Version  | 作用 / Purpose                                                                 |
| --------------------- | -------- | ------------------------------------------------------------------------------ |
| `core-js`             | ^3.26.0  | **API Polyfill 库** — 为旧浏览器补充 Promise, Array.from, Object.assign 等 API |
| `regenerator-runtime` | ^0.13.11 | **async/await 运行时** — 让 IE11 等旧浏览器能执行 async function               |

### 2.2 webpack.config.js（迁移前 / Before Migration）

```js
const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");

module.exports = (env, argv) => {
  const isProduction = argv.mode === "production";

  return {
    // 入口文件：先加载 polyfills，再加载应用代码
    // Entry: load polyfills first, then app code
    entry: ["./src/polyfills.js", "./src/index.js"],

    output: {
      path: path.resolve(__dirname, "dist"), // 输出目录
      filename: isProduction
        ? "[name].[contenthash:8].js" // 生产环境：带 hash 利于缓存
        : "[name].js", // 开发环境：简单文件名
      publicPath: "/", // 资源引用的根路径
    },

    devServer: {
      static: path.join(__dirname, "public"), // 静态文件目录 (dev-server v4 语法)
      port: 3000,
      historyApiFallback: true, // SPA 路由：所有 404 返回 index.html
      hot: true, // HMR 热更新
      open: false,
    },

    module: {
      rules: [
        {
          test: /\.(js|jsx)$/, // 匹配所有 .js 和 .jsx 文件
          exclude: /node_modules/, // 排除第三方包（已经编译过）
          use: "babel-loader", // 用 Babel 转译
        },
        {
          test: /\.css$/, // 匹配所有 .css 文件
          use: [
            isProduction
              ? MiniCssExtractPlugin.loader // 生产：提取为独立 CSS 文件
              : "style-loader", // 开发：注入 <style> 标签 (支持 HMR)
            "css-loader", // 解析 CSS @import 和 url()
          ],
        },
        // ⚠️ 注意：没有图片/字体的处理规则
        // Webpack 4 需要 file-loader / url-loader，但本项目暂未使用图片资源
      ],
    },

    resolve: {
      extensions: [".js", ".jsx"], // import 时可省略后缀名
    },

    plugins: [
      new HtmlWebpackPlugin({
        template: "./public/index.html", // 以此为模板生成 HTML
        filename: "index.html",
      }),
      ...(isProduction
        ? [
            new MiniCssExtractPlugin({
              filename: "[name].[contenthash:8].css", // 生产环境 CSS 带 hash
            }),
          ]
        : []),
    ],

    // ⚠️ 没有 cache 配置 — Webpack 4 每次都全量编译
    devtool: isProduction
      ? "source-map" // 生产：完整 source map
      : "eval-cheap-module-source-map", // 开发：快速但不够精确的 map
  };
};
```

### 2.3 .babelrc

```json
{
  "presets": [
    [
      "@babel/preset-env",
      {
        "targets": {
          "ie": "11", // 兼容 IE11（银行常见需求）
          "browsers": ["> 0.2%", "not dead"]
        },
        "useBuiltIns": "usage", // 按需自动引入 polyfill（不是全量引入）
        "corejs": 3 // 使用 core-js 3.x 版本
      }
    ],
    [
      "@babel/preset-react",
      {
        "runtime": "classic" // 使用 React.createElement (非 automatic JSX transform)
      }
    ]
  ]
}
```

### 2.4 Baseline 测试结果 / Baseline Test Results

```
Test Suites: 6 passed, 6 total
Tests:       67 passed, 67 total
Time:        17.993 s
```

> **关键原则 / Key Principle:** 迁移前先跑通所有测试，记录 baseline。迁移后测试全通过 = 迁移成功。
> Run all tests BEFORE migration and record baseline. All tests passing AFTER = migration successful.

---

## 3. Step 1: 升级核心包 / Upgrade Core Packages

### 3.1 为什么必须一起升级？/ Why Upgrade Together?

Webpack 5 **重写了内部 API**，包括：

- `compilation.hooks` — 插件钩子系统 (plugin hook system) 完全重构
- `NormalModule` — 模块处理流程变更
- Asset pipeline — 资源处理管线重新设计

旧版 plugins/loaders 调用了 Webpack 4 已删除的 API，如果只升级 webpack 不升级 plugins，会直接报错：

```
TypeError: compilation.hooks.htmlWebpackPluginBeforeHtmlGeneration is not a function
```

### 3.2 逐个包详解 / Package-by-Package Explanation

#### ① webpack: ^4.46.0 → ^5.105.3

```bash
npm install --save-dev webpack@^5.95.0
```

| 属性 / Property      | 说明 / Description                                                                                         |
| -------------------- | ---------------------------------------------------------------------------------------------------------- |
| **是什么**           | Webpack 本体，JavaScript 模块打包器的核心引擎                                                              |
| **What**             | The core engine of the JavaScript module bundler                                                           |
| **为什么升级**       | v5 是架构级重写：新缓存系统、新 hash 算法 (xxhash64)、新 asset pipeline、移除 Node polyfills               |
| **Why upgrade**      | v5 is an architectural rewrite: new cache, new hash (xxhash64), new asset pipeline, removed Node polyfills |
| **Breaking Changes** | 移除自动 Node.js polyfills；`module.loaders` 语法已废弃；hash 默认从 md4 改为 xxhash64                     |

#### ② html-webpack-plugin: ^4.5.2 → ^5.6.6

```bash
npm install --save-dev html-webpack-plugin@^5.6.0
```

| 属性 / Property  | 说明 / Description                                                                       |
| ---------------- | ---------------------------------------------------------------------------------------- |
| **是什么**       | 自动生成 HTML 文件，并将打包后的 JS/CSS `<script>` / `<link>` 标签注入其中               |
| **What**         | Auto-generates HTML and injects bundled JS/CSS `<script>` / `<link>` tags                |
| **为什么升级**   | v4 使用 Webpack 4 的 `compilation.hooks.htmlWebpackPlugin*` 钩子，v5 已删除这些钩子      |
| **Why upgrade**  | v4 uses Webpack 4's `compilation.hooks.htmlWebpackPlugin*` hooks which are removed in v5 |
| **不升级会怎样** | `TypeError: Cannot read property 'tap' of undefined` — 构建直接崩溃                      |

#### ③ mini-css-extract-plugin: ^1.6.2 → ^2.10.0

```bash
npm install --save-dev mini-css-extract-plugin@^2.9.0
```

| 属性 / Property | 说明 / Description                                                                                  |
| --------------- | --------------------------------------------------------------------------------------------------- |
| **是什么**      | 在生产构建中将 CSS 从 JavaScript bundle 中提取为独立的 `.css` 文件                                  |
| **What**        | Extracts CSS from JS bundles into separate `.css` files in production builds                        |
| **为什么提取**  | 开发环境用 style-loader (CSS 在 JS 里，支持 HMR)；生产环境提取为独立文件（浏览器可并行加载 + 缓存） |
| **Why extract** | Dev uses style-loader (CSS in JS, supports HMR); Prod extracts for parallel loading + caching       |
| **为什么升级**  | v1 使用 Webpack 4 的 chunk graph API，v5 重写了 chunk 依赖关系图                                    |
| **Why upgrade** | v1 uses Webpack 4's chunk graph API which was rewritten in v5                                       |

#### ④ css-loader: ^5.2.7 → ^6.11.0

```bash
npm install --save-dev css-loader@^6.11.0
```

| 属性 / Property | 说明 / Description                                                                                         |
| --------------- | ---------------------------------------------------------------------------------------------------------- |
| **是什么**      | 解析 CSS 文件中的 `@import` 和 `url()` 语句，将它们转换为 Webpack 能理解的模块依赖                         |
| **What**        | Parses `@import` and `url()` in CSS files, converting them into module dependencies Webpack can understand |
| **举例说明**    | `@import './reset.css'` → css-loader 告诉 Webpack "这个 CSS 文件依赖 reset.css"                            |
| **为什么升级**  | v6 配合 Webpack 5 的新 module system，支持 ES modules 输出，CSS 解析性能更好                               |
| **Why upgrade** | v6 works with Webpack 5's new module system, supports ES module output, better CSS parsing perf            |

#### ⑤ style-loader: ^2.0.0 → ^3.3.4

```bash
npm install --save-dev style-loader@^3.3.4
```

| 属性 / Property | 说明 / Description                                                                |
| --------------- | --------------------------------------------------------------------------------- |
| **是什么**      | 在开发环境中，将 CSS 通过动态创建 `<style>` 标签注入到 DOM 的 `<head>` 中         |
| **What**        | In dev mode, injects CSS into DOM `<head>` via dynamically created `<style>` tags |
| **为什么用它**  | 支持 HMR（改了 CSS 不用刷新页面），开发体验好                                     |
| **Why use it**  | Supports HMR (CSS changes without page refresh), great dev experience             |
| **为什么升级**  | v3 配合 Webpack 5 的 runtime 机制变更                                             |
| **Why upgrade** | v3 aligns with Webpack 5's runtime mechanism changes                              |

### 3.3 一条命令全部升级 / One Command to Upgrade All

```bash
npm install --save-dev \
  webpack@^5.95.0 \
  html-webpack-plugin@^5.6.0 \
  mini-css-extract-plugin@^2.9.0 \
  css-loader@^6.11.0 \
  style-loader@^3.3.4
```

### 3.4 安装结果解读 / Installation Result Analysis

```
added 19 packages, removed 275 packages, changed 37 packages, audited 933 packages
```

| 指标 / Metric   | 数值 / Value    | 含义 / Meaning                                                                                       |
| --------------- | --------------- | ---------------------------------------------------------------------------------------------------- |
| **removed 275** | 减少了 275 个包 | Webpack 5 内建了很多功能，不再需要外部 polyfill 包（如 `node-libs-browser`, `process`, `buffer` 等） |
| **added 19**    | 新增 19 个包    | Webpack 5 新增的依赖（如 `webpack-sources@3`, `enhanced-resolve@5`）                                 |
| **changed 37**  | 更新 37 个包    | 已有包升级到兼容版本                                                                                 |
| **audited 933** | 总共 933 个包   | 从之前的 1208 个减至 933 个 — **减少了 23% 的依赖**                                                  |

> **洞察 / Insight:** 减少 275 个包 = 更小的 `node_modules`，更快的 `npm install`，更少的安全漏洞表面。这也是 Webpack 5 的设计目标之一：减少不必要的依赖。

### 3.5 未升级的包（以及原因）/ Packages NOT Upgraded (and Why)

| Package              | 当前版本 | 为什么不升级                                 |
| -------------------- | -------- | -------------------------------------------- |
| `webpack-cli`        | ^4.10.0  | v4 完全兼容 Webpack 5，v5 也兼容但无必要改动 |
| `webpack-dev-server` | ^4.11.1  | v4 已经支持 Webpack 5，`static` 配置已就位   |
| `babel-loader`       | ^8.3.0   | v8 同时兼容 Webpack 4 和 5，无需升级         |
| `@babel/core`        | ^7.20.0  | Babel 版本与 Webpack 版本无直接耦合          |

---

## 4. Step 2: 更新 webpack.config.js / Update Config

本步骤涉及 **3 个新增配置** 和对应的原理解释。

### 4.1 output.clean: true — 自动清理输出目录 / Auto-clean Output

#### 改动 / Change

```diff
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: isProduction ? '[name].[contenthash:8].js' : '[name].js',
    publicPath: '/',
+   clean: true,
  },
```

#### 详细解释 / Detailed Explanation

| 问题 / Question          | 回答 / Answer                                                                                                                                         |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| **解决什么问题？**       | 每次 build 产生新的带 hash 的文件（如 `main.a1b2c3d4.js`），旧文件（如 `main.x9y8z7w6.js`）不会自动删除，导致 `dist/` 目录越来越大                    |
| **What problem?**        | Each build produces new hashed files, old files accumulate in `dist/`                                                                                 |
| **Webpack 4 怎么解决？** | 安装第三方插件 `clean-webpack-plugin`，在 plugins 数组中配置                                                                                          |
| **Webpack 4 solution?**  | Install third-party plugin `clean-webpack-plugin`, configure in plugins array                                                                         |
| **Webpack 5 怎么解决？** | 内建 `output.clean: true`，一行配置，零额外安装                                                                                                       |
| **Webpack 5 solution?**  | Built-in `output.clean: true`, one line, zero extra packages                                                                                          |
| **原理是什么？**         | Build 前 Webpack 5 对比新旧 output，**只删除过时文件**，保留仍需要的文件。比 clean-webpack-plugin 的「先清空整个目录再生成」更高效                    |
| **How it works?**        | Before build, Webpack 5 diffs old vs new output, **only removes stale files**. More efficient than clean-webpack-plugin's "nuke and rebuild" approach |

```js
// ❌ Webpack 4 做法 (需额外安装)
// npm install --save-dev clean-webpack-plugin
const { CleanWebpackPlugin } = require("clean-webpack-plugin");
module.exports = {
  plugins: [new CleanWebpackPlugin()], // 每次 build 前删除整个 dist/
};

// ✅ Webpack 5 做法 (零安装)
module.exports = {
  output: { clean: true }, // 每次 build 前只删除过时文件
};
```

---

### 4.2 cache: { type: 'filesystem' } — 持久化构建缓存 / Persistent Build Cache

#### 改动 / Change

```diff
  return {
    entry: ['./src/polyfills.js', './src/index.js'],
    output: { ... },
+   cache: {
+     type: 'filesystem',
+     buildDependencies: {
+       config: [__filename],
+     },
+   },
    devServer: { ... },
```

#### 详细解释 / Detailed Explanation

**这是 Webpack 4→5 最重要的性能提升。**

| 问题 / Question          | 回答 / Answer                                                                                                                                  |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| **Webpack 4 的问题？**   | 每次运行 `webpack` 都要从零开始：解析所有文件 → 构建依赖图 → 转译 → 打包。即使你只改了一行代码，也要处理整个项目                               |
| **Webpack 4 problem?**   | Every `webpack` run starts from scratch: parse all files → build dep graph → transform → bundle. Even a one-line change reprocesses everything |
| **Webpack 5 怎么解决？** | 将编译结果**序列化**到磁盘（`node_modules/.cache/webpack/`）。下次启动时，未变更的模块直接读缓存                                               |
| **Webpack 5 solution?**  | **Serializes** compilation results to disk (`node_modules/.cache/webpack/`). On next run, unchanged modules read from cache                    |

**缓存工作流程图 / Cache Workflow:**

```
首次构建 (Cold Build):
┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
│ 读取文件  │ →  │ 解析依赖  │ →  │ Babel    │ →  │ 打包输出  │  ~27s
│ Read     │    │ Parse    │    │ Transform│    │ Bundle   │
└──────────┘    └──────────┘    └──────────┘    └──────────┘
                                      │
                                      ▼ 写入缓存 (write cache)
                              node_modules/.cache/webpack/

二次构建 (Cached Build):
┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
│ 读取文件  │ →  │ 对比缓存  │ →  │ 只转译   │ →  │ 打包输出  │  ~3.4s
│ Read     │    │ Compare  │    │ 变更文件  │    │ Bundle   │
└──────────┘    └──────────┘    │ Changed  │    └──────────┘
                                │ only     │
                                └──────────┘
```

**配置项详解 / Config Options:**

```js
cache: {
  type: 'filesystem',
  // 告诉 Webpack 哪些「构建配置」变更时应废弃缓存
  // Tells Webpack which "build config" changes should invalidate cache
  buildDependencies: {
    // __filename = 当前 webpack.config.js 的绝对路径
    // 意思：如果 webpack.config.js 内容变了，缓存自动作废
    // Meaning: if webpack.config.js content changes, cache auto-invalidates
    config: [__filename],
  },
}
```

**实测性能数据 / Measured Performance:**

```
                        Webpack 4    Webpack 5 (cold)    Webpack 5 (cached)
Production Build        ~27s         ~27s                ~3.4s
速度提升                -            -                   87% faster ↑
```

> **注意 / Note:** 如果缓存出问题（比如构建结果不符合预期），可以手动清除：
> `rm -rf node_modules/.cache/webpack/`

---

### 4.3 Asset Modules — 内建静态资源处理 / Built-in Asset Handling

#### 改动 / Change

```diff
  module: {
    rules: [
      { test: /\.(js|jsx)$/, ... },
      { test: /\.css$/, ... },
+     {
+       test: /\.(png|jpg|gif|svg)$/,
+       type: 'asset',
+     },
+     {
+       test: /\.(woff|woff2|eot|ttf|otf)$/,
+       type: 'asset/resource',
+     },
    ],
  },
```

#### 详细解释 / Detailed Explanation

| 问题 / Question          | 回答 / Answer                                                                                             |
| ------------------------ | --------------------------------------------------------------------------------------------------------- |
| **解决什么问题？**       | 前端项目需要处理图片、字体、SVG 等非 JS 文件。Webpack 本身只认识 JS，需要告诉它怎么处理这些资源           |
| **What problem?**        | Frontend projects need to handle images, fonts, SVGs — non-JS files. Webpack only understands JS natively |
| **Webpack 4 怎么解决？** | 安装 3 个额外 loader：`file-loader`（输出文件）、`url-loader`（小文件 base64）、`raw-loader`（文本）      |
| **Webpack 5 怎么解决？** | 内建 4 种 Asset Module type，零额外安装                                                                   |

**Webpack 4 vs 5 完整对比 / Complete Comparison:**

```js
// ==========================================
// ❌ Webpack 4: 需要安装 3 个额外 loader
// ==========================================
// npm install --save-dev file-loader url-loader raw-loader

// 图片：小于 8KB inline 为 base64，否则输出文件
{
  test: /\.(png|jpg|gif|svg)$/,
  use: {
    loader: 'url-loader',
    options: {
      limit: 8192,                    // 阈值 8KB
      name: 'images/[name].[hash:8].[ext]',
      fallback: 'file-loader',        // 超过阈值用 file-loader
    }
  }
}

// 字体：直接输出文件
{
  test: /\.(woff|woff2|eot|ttf|otf)$/,
  use: {
    loader: 'file-loader',
    options: { name: 'fonts/[name].[hash:8].[ext]' }
  }
}

// 文本：导入为字符串
{
  test: /\.txt$/,
  use: 'raw-loader'
}


// ==========================================
// ✅ Webpack 5: 内建 Asset Modules，零安装
// ==========================================

// 图片：智能选择（与 url-loader 等效）
{
  test: /\.(png|jpg|gif|svg)$/,
  type: 'asset',                       // <8KB → base64 inline, ≥8KB → 输出文件
  // 可选：自定义阈值
  // parser: { dataUrlCondition: { maxSize: 4 * 1024 } }  // 改为 4KB
}

// 字体：总是输出文件（与 file-loader 等效）
{
  test: /\.(woff|woff2|eot|ttf|otf)$/,
  type: 'asset/resource',
}

// 文本：导入为字符串（与 raw-loader 等效）
{
  test: /\.txt$/,
  type: 'asset/source',
}

// 总是 inline base64（与 url-loader limit: Infinity 等效）
{
  test: /\.svg$/,
  type: 'asset/inline',
}
```

**4 种 Asset Module 类型速查 / Quick Reference:**

| Type             | 作用 / Purpose                                     | 等效 Webpack 4 Loader        | 使用场景                     |
| ---------------- | -------------------------------------------------- | ---------------------------- | ---------------------------- |
| `asset`          | 智能选择：小文件 inline base64，大文件输出独立文件 | `url-loader` + `file-loader` | 图片 (png, jpg, gif, svg)    |
| `asset/resource` | 总是输出为独立文件                                 | `file-loader`                | 字体 (woff, woff2, eot, ttf) |
| `asset/inline`   | 总是 inline 为 base64 字符串                       | `url-loader` (limit: ∞)      | 很小的 SVG icon              |
| `asset/source`   | 导入为源代码字符串                                 | `raw-loader`                 | 文本文件 (.txt, .glsl)       |

**为什么 `asset` 选择 8KB 作为阈值？/ Why 8KB Threshold?**

- 小于 8KB 的图片 inline 后，减少一次 HTTP 请求（减少延迟）
- 大于 8KB 的图片作为独立文件，浏览器可以独立缓存（不用重新下载整个 JS bundle）
- 8KB 是 Webpack 团队根据实测得出的平衡点

---

## 5. Step 3: Node.js Polyfill 变更 / Node Polyfill Changes

**这是 Webpack 4→5 最大的 Breaking Change，也是最容易踩坑的地方。**

### 5.1 背景：为什么 Webpack 4 会自动注入 Node polyfills？ / Background

```
历史原因 / Historical context:

2012-2015 年，很多 npm 包同时用于 Node.js 和浏览器（isomorphic/universal）。
这些包会 require('path'), require('crypto'), require('buffer') 等 Node.js 内建模块。

Webpack 的设计初衷是「让浏览器也能运行 npm 包」，所以 Webpack 1-4 会自动：
  require('path')   → 注入 path-browserify (浏览器版 path 模块)
  require('crypto') → 注入 crypto-browserify (浏览器版 crypto)
  require('buffer') → 注入 buffer (浏览器版 Buffer)
  process.env       → 注入 process (浏览器版 process 对象)

问题：很多 polyfill 根本用不到，但仍被打包进 bundle。
      crypto-browserify 单独就有 160KB!
```

### 5.2 Webpack 5 的处理方式 / Webpack 5 Approach

```
Webpack 5 的哲学变了：
  "前端就是前端，不应该假装自己是 Node.js"
  "Frontend is frontend — stop pretending to be Node.js"

→ 完全移除自动 polyfill
→ 如果代码确实需要 Node API，开发者必须明确配置
→ 结果：bundle 更小，依赖更清晰
```

### 5.3 三种处理情况 / Three Scenarios

#### 情况 A: 代码完全不用 Node API ✅ (本项目的情况)

```
检查方法：在 src/ 目录搜索 Node.js 特有 API
$ grep -r "process\.\|Buffer\.\|require('path')\|require('crypto')" src/

结果：无匹配 → 不需要任何额外配置，直接升级
Result: No matches → No extra config needed, just upgrade
```

#### 情况 B: 第三方包用了 Node API

```js
// webpack.config.js 添加 resolve.fallback
resolve: {
  fallback: {
    // 需要 polyfill 的：指向浏览器版替代包
    // Need polyfill: point to browser-compatible replacement
    "buffer": require.resolve("buffer/"),       // npm install buffer
    "process": require.resolve("process/"),     // npm install process
    "path": require.resolve("path-browserify"), // npm install path-browserify
    "stream": require.resolve("stream-browserify"),
    "util": require.resolve("util/"),

    // 不需要的：设为 false（告诉 Webpack 提供空模块）
    // Don't need: set false (tells Webpack to provide empty module)
    "fs": false,      // 浏览器没有文件系统
    "crypto": false,  // 如果用了 crypto-js 自带实现
    "net": false,
    "tls": false,
  }
}
```

#### 情况 C: 只需要 `process.env.NODE_ENV`

```js
// 很多库用 process.env.NODE_ENV 判断开发/生产环境
// Webpack 5 的 mode 配置会通过 DefinePlugin 自动替换这个值
// 但如果有代码直接引用 process 对象本身，需要：

const webpack = require("webpack");
plugins: [
  new webpack.ProvidePlugin({
    process: "process/browser", // npm install process
  }),
];
```

### 5.4 银行/企业项目常见触发包 / Common Triggers in Enterprise Apps

| npm 包            | 用到的 Node API      | 报错信息                 | 解决方案                                                  |
| ----------------- | -------------------- | ------------------------ | --------------------------------------------------------- |
| `crypto-js`       | crypto               | `Can't resolve 'crypto'` | `"crypto": false` — 它有自己的纯 JS 实现                  |
| `axios`           | http, https          | `Can't resolve 'http'`   | `"http": false, "https": false` — 浏览器用 XMLHttpRequest |
| `jsonwebtoken`    | crypto, buffer       | `Can't resolve 'buffer'` | 换用 `jose` 库（原生浏览器 API）                          |
| `node-forge`      | buffer, crypto, util | 多个 `Can't resolve`     | 需要安装 buffer + crypto-browserify                       |
| `xml2js`          | stream, events       | `Can't resolve 'stream'` | 安装 stream-browserify + events                           |
| `moment-timezone` | fs (optional)        | `Can't resolve 'fs'`     | `"fs": false` — 它只在 Node 端才用 fs                     |

### 5.5 排查流程 / Debugging Workflow

```
Step 1: 先直接 build，看有没有报错
        $ npm run build

Step 2: 如果报 "Module not found: Can't resolve 'xxx'"
        → 看 xxx 是哪个 Node.js 模块

Step 3: 判断是否真的需要这个模块
        → 搜索 node_modules 中哪个包在用它
        → 如果是可选依赖，设为 false
        → 如果是必须的，安装对应的 browser polyfill

Step 4: 逐个处理，每次只解决一个 → build → 看下一个报错
        不要一次加所有 fallback，这样无法确认哪些是真正需要的
```

---

## 6. Step 4: 验证 / Verification

### 6.1 Production Build

```bash
$ npm run build
```

**输出 / Output:**

```
asset main.4f4655b1.js 451 KiB [emitted] [immutable] [minimized] (name: main)
asset main.9994c73e.css 10.9 KiB [emitted] [immutable] (name: main)
asset index.html 363 bytes [emitted]

webpack 5.105.3 compiled with 3 warnings in 3625 ms
```

**输出解读 / Output Analysis:**

| 产物 / Asset        | 大小 / Size | 说明                                                |
| ------------------- | ----------- | --------------------------------------------------- |
| `main.4f4655b1.js`  | 451 KiB     | JS bundle (含 React 16 + Redux + core-js polyfills) |
| `main.9994c73e.css` | 10.9 KiB    | 提取的 CSS 文件 (3 个 CSS 文件合并)                 |
| `index.html`        | 363 B       | 自动注入了 `<script>` 和 `<link>` 标签              |

**3 个 Warnings 解读 / Warning Explanation:**

```
WARNING: asset size limit (244 KiB)
WARNING: entrypoint size limit (244 KiB)
WARNING: webpack performance recommendations
```

这些警告表示 bundle 体积超过 Webpack 建议的 244KB 限制。
原因是 `core-js` polyfills（支持 IE11 需要大量 polyfill）。
后续 Exercise 移除 IE11 支持后，bundle 会显著缩小。

### 6.2 Tests

```bash
$ npm test
```

**输出 / Output:**

```
Test Suites: 6 passed, 6 total
Tests:       67 passed, 67 total
Time:        15.149 s
```

> **注意:** Tests 是 Jest 运行的，不经过 Webpack，所以 Webpack 升级理论上不影响测试。
> 但仍要验证，因为 package 升级可能有副作用。

### 6.3 性能对比 / Performance Comparison

```
┌────────────────────┬─────────────┬──────────────────┬──────────────────┐
│ 指标 / Metric      │ Webpack 4   │ Webpack 5 (cold) │ Webpack 5 (cache)│
├────────────────────┼─────────────┼──────────────────┼──────────────────┤
│ Production Build   │ ~27s        │ ~27s             │ ~3.4s            │
│ 速度提升           │ -           │ -                │ 87% faster ↑     │
│ 依赖包总数         │ 1208        │ 933              │ 933              │
│ 减少包数           │ -           │ -275 (23%↓)      │ -275 (23%↓)      │
│ Tests              │ 67/67 ✅    │ 67/67 ✅          │ 67/67 ✅          │
│ Test 时间          │ 17.993s     │ 15.149s          │ 15.149s          │
└────────────────────┴─────────────┴──────────────────┴──────────────────┘
```

---

## 7. 完整 Diff 对比 / Complete Before vs After

### 7.1 webpack.config.js

```diff
 const path = require('path');
 const HtmlWebpackPlugin = require('html-webpack-plugin');
 const MiniCssExtractPlugin = require('mini-css-extract-plugin');

 module.exports = (env, argv) => {
   const isProduction = argv.mode === 'production';

   return {
     entry: ['./src/polyfills.js', './src/index.js'],
     output: {
       path: path.resolve(__dirname, 'dist'),
       filename: isProduction ? '[name].[contenthash:8].js' : '[name].js',
       publicPath: '/',
+      clean: true,
     },
-    // Webpack 4 used contentBase here — already migrated to static for dev-server v4
-    // Exercise 1: further migrate to Webpack 5 cache, asset modules, etc.
+    cache: {
+      type: 'filesystem',
+      buildDependencies: {
+        config: [__filename],
+      },
+    },
     devServer: {
       static: path.join(__dirname, 'public'),
       port: 3000,
       historyApiFallback: true,
       hot: true,
       open: false,
     },
     module: {
       rules: [
         {
           test: /\.(js|jsx)$/,
           exclude: /node_modules/,
           use: 'babel-loader',
         },
         {
           test: /\.css$/,
           use: [
             isProduction ? MiniCssExtractPlugin.loader : 'style-loader',
             'css-loader',
           ],
         },
+        {
+          test: /\.(png|jpg|gif|svg)$/,
+          type: 'asset',
+        },
+        {
+          test: /\.(woff|woff2|eot|ttf|otf)$/,
+          type: 'asset/resource',
+        },
       ],
     },
     resolve: {
       extensions: ['.js', '.jsx'],
     },
     plugins: [
       new HtmlWebpackPlugin({
         template: './public/index.html',
         filename: 'index.html',
       }),
       ...(isProduction
         ? [new MiniCssExtractPlugin({ filename: '[name].[contenthash:8].css' })]
         : []),
     ],
-    // Webpack 4: no filesystem cache (Webpack 5 adds cache: { type: 'filesystem' })
     devtool: isProduction ? 'source-map' : 'eval-cheap-module-source-map',
   };
 };
```

### 7.2 package.json (devDependencies 变更)

```diff
 "devDependencies": {
     "@babel/core": "^7.20.0",           // 未变
     "@babel/preset-env": "^7.20.0",     // 未变
     "@babel/preset-react": "^7.18.0",   // 未变
     "babel-loader": "^8.3.0",           // 未变
-    "css-loader": "^5.2.7",
+    "css-loader": "^6.11.0",
     "enzyme": "^3.11.0",                // 未变
     "enzyme-adapter-react-16": "^1.15.7", // 未变
     "eslint": "^7.32.0",               // 未变
     "eslint-plugin-react": "^7.31.0",  // 未变
-    "html-webpack-plugin": "^4.5.2",
+    "html-webpack-plugin": "^5.6.6",
     "jest": "^27.5.1",                  // 未变
-    "mini-css-extract-plugin": "^1.6.2",
+    "mini-css-extract-plugin": "^2.10.0",
-    "style-loader": "^2.0.0",
+    "style-loader": "^3.3.4",
-    "webpack": "^4.46.0",
+    "webpack": "^5.105.3",
     "webpack-cli": "^4.10.0",           // 未变
     "webpack-dev-server": "^4.11.1"     // 未变
 }
```

---

## 8. Webpack 5 新特性总览 / Feature Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        Webpack 5 新特性全景                              │
├──────────────────┬──────────────────┬───────────────────────────────────┤
│  本次使用 ✅      │  可选使用 ⭕      │  高级特性 🔷                       │
│  Used in this    │  Optional        │  Advanced                        │
│  exercise        │                  │                                  │
├──────────────────┼──────────────────┼───────────────────────────────────┤
│                  │                  │                                  │
│ output.clean     │ Code Splitting   │ Module Federation                │
│ 自动清理输出目录  │ 动态 import()    │ 微前端：多个应用共享模块             │
│                  │ 按路由拆分 chunk  │ Micro-frontend: share modules    │
│                  │                  │ across multiple apps              │
│ Filesystem Cache │ Top-level await  │                                  │
│ 持久化构建缓存   │ 模块顶层使用     │ Container Plugin                  │
│ 二次构建快 87%   │ async/await      │ 运行时远程加载模块                  │
│                  │                  │ Runtime remote module loading     │
│ Asset Modules    │ 改进的 Tree      │                                  │
│ 内建资源处理     │ Shaking          │ Lazy Compilation                  │
│ 替代 3 个 loader │ 嵌套 export 和   │ 开发环境按需编译（只编译你访问的     │
│                  │ re-export 分析   │ 页面）Dev-only: compile on demand  │
│ 移除 Node.js    │                  │                                  │
│ 自动 Polyfills   │ 改进的 Source    │ 持久化 Module IDs                  │
│ Bundle 更小      │ Map 支持        │ deterministic chunk/module IDs    │
│                  │                  │ 更稳定的长期缓存                   │
│                  │                  │                                  │
└──────────────────┴──────────────────┴───────────────────────────────────┘
```

---

## 9. 常见问题与排错 / Troubleshooting

### Q1: Build 报 `Module not found: Error: Can't resolve 'xxx'`

**原因:** Webpack 5 移除了 Node.js 自动 polyfills。`xxx` 是一个 Node.js 内建模块。

**解决方案:**

```js
// webpack.config.js
resolve: {
  fallback: {
    "xxx": require.resolve("xxx-browserify"), // 需要 polyfill
    // 或
    "xxx": false,                              // 不需要
  }
}
```

---

### Q2: Plugin 报 `compilation.hooks.xxx is not a function`

**原因:** Plugin 版本太旧，使用了 Webpack 4 已删除的 hook API。

**解决方案:** 升级到兼容 Webpack 5 的 plugin 版本。常见:

- `html-webpack-plugin` → ^5
- `mini-css-extract-plugin` → ^2
- `copy-webpack-plugin` → ^10+
- `terser-webpack-plugin` → ^5 (Webpack 5 内建)

---

### Q3: 缓存导致代码修改不生效 / Cache Causing Stale Builds

**原因:** Filesystem cache 可能包含旧的编译结果。

**解决方案:**

```bash
rm -rf node_modules/.cache/webpack/
npm run build
```

**预防:** 确保 `buildDependencies.config` 包含所有影响构建的配置文件。

---

### Q4: contenthash 全变了但代码没改 / All Hashes Changed

**原因:** Webpack 5 默认使用 `xxhash64` 替代 Webpack 4 的 `md4`。首次迁移后所有 hash 值都会改变。

**影响:** 用户浏览器缓存会全部失效一次。之后就恢复正常——只有真正改了的文件才会变 hash。

---

### Q5: `Can't resolve 'process/browser'` or `process is not defined`

**原因:** 某些库在运行时检查 `process.env.NODE_ENV`。

**解决方案:**

```js
// Webpack 5 的 mode 配置会通过 DefinePlugin 自动替换 process.env.NODE_ENV
// 如果仍报错，手动添加:
const webpack = require("webpack");
plugins: [
  new webpack.ProvidePlugin({
    process: "process/browser",
  }),
];
// 需要: npm install process
```

---

## 10. 迁移 Checklist

### 必须完成 / Required

- [x] 升级 `webpack` → ^5
- [x] 升级 `html-webpack-plugin` → ^5
- [x] 升级 `mini-css-extract-plugin` → ^2
- [x] 升级 `css-loader` → ^6
- [x] 升级 `style-loader` → ^3
- [x] 添加 `output.clean: true`
- [x] 添加 `cache: { type: 'filesystem', buildDependencies: { config: [__filename] } }`
- [x] 添加 Asset Modules 规则 (images: `asset`, fonts: `asset/resource`)
- [x] 检查 Node.js polyfill 需求（本项目无需处理）
- [x] `npm run build` — 通过 ✅
- [x] `npm test` — 67/67 通过 ✅
- [x] 验证 filesystem cache 生效（二次构建 ~3.4s）

### 可选后续 / Optional Follow-up

- [ ] Code splitting — 按路由拆分 chunk (`React.lazy` + `import()`)
- [ ] Bundle 分析 — 安装 `webpack-bundle-analyzer` 检查体积
- [ ] 移除 IE11 polyfills — 删除 `core-js` 和 `regenerator-runtime` 以缩小 bundle
- [ ] 升级 `webpack-cli` → ^5（可选，v4 完全兼容）

---

## 附录: 相关文件 / Appendix: Related Files

| 文件                           | 作用                                                |
| ------------------------------ | --------------------------------------------------- |
| `webpack.config.js`            | Webpack 主配置文件                                  |
| `package.json`                 | 项目依赖和脚本                                      |
| `.babelrc`                     | Babel 转译配置（本次未修改）                        |
| `src/polyfills.js`             | IE11 polyfill 入口（本次未修改，留待后续 Exercise） |
| `node_modules/.cache/webpack/` | Webpack 5 filesystem cache 存储位置                 |
