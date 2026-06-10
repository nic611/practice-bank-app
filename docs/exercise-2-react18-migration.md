# Exercise 2: React 16 → 18 完整迁移指南

# Exercise 2: React 16 → 18 Complete Migration Guide

> **项目背景 / Project Context:**
> 将一个 React 16 class-based 银行前端应用升级到 React 18。
> 保持 class 组件不变（hooks 迁移留到 Exercise 5），只修复废弃 API。
>
> **迁移范围 / Scope:**
>
> - React/ReactDOM 版本升级
> - ReactDOM.render() → createRoot()
> - 5 个废弃生命周期方法修复
> - Enzyme 测试适配器更换
> - **不做：** class → hooks 转换 (Exercise 5), Enzyme → RTL (Exercise 3)

---

## 目录 / Table of Contents

1. [概览与思维导图](#1-概览与思维导图)
2. [React 版本演进](#2-react-版本演进-1617181619)
3. [迁移前状态](#3-迁移前状态--pre-migration-state)
4. [Step 1: 升级核心包](#4-step-1-升级核心包--upgrade-packages)
5. [Step 2: ReactDOM.render → createRoot](#5-step-2-reactdomrender--createroot)
6. [Step 3: 修复废弃生命周期](#6-step-3-修复废弃生命周期--fix-deprecated-lifecycles)
7. [Step 4: 修复 Enzyme 适配器](#7-step-4-修复-enzyme-适配器--fix-enzyme-adapter)
8. [Step 5: 验证](#8-step-5-验证--verification)
9. [完整 Diff](#9-完整-diff)
10. [React 18 新特性总览](#10-react-18-新特性总览)
11. [常见问题与排错](#11-常见问题与排错--troubleshooting)
12. [迁移 Checklist](#12-迁移-checklist)
13. [Growth Notes 成长笔记](#13-growth-notes-成长笔记)

---

## 1. 概览与思维导图

### 发现的 Deprecated Patterns

| Pattern                     | 数量   | 涉及文件                          | 严重程度                   |
| --------------------------- | ------ | --------------------------------- | -------------------------- |
| `ReactDOM.render()`         | 1      | index.js                          | Critical — React 18 必须改 |
| `componentWillMount`        | 2      | Dashboard.jsx, UserProfile.jsx    | High — React 19 会移除     |
| `componentWillReceiveProps` | 1      | AccountDetails.jsx                | High                       |
| `componentWillUpdate`       | 2      | Modal.jsx, NotificationBanner.jsx | High                       |
| `connect()` HOC             | 8      | 7 个组件                          | Medium — 留到 Exercise 5   |
| **Total**                   | **14** | **9 files**                       | —                          |

### 思维导图

```
                    ┌───────────────────────┐
                    │ React 16 → 18 迁移     │
                    └───────────┬───────────┘
                                │
        ┌───────────────────────┼───────────────────────┐
        │                       │                       │
  ┌─────┴─────┐          ┌─────┴─────┐          ┌─────┴─────┐
  │  STEP 1   │          │  STEP 2   │          │  STEP 3   │
  │ 升级包     │          │ 入口改造   │          │ 生命周期   │
  │ react@18  │          │ createRoot│          │ 修复      │
  │ react-dom │          │           │          │           │
  └─────┬─────┘          └─────┬─────┘          └─────┬─────┘
        │                      │                      │
   react@18.3.1         ReactDOM.render       componentWillMount
   react-dom@18.3.1     ↓                    → componentDidMount
                        createRoot()
                        from 'react-dom       componentWillReceiveProps
                        /client'              → componentDidUpdate(prevProps)

                                              componentWillUpdate
                                              → componentDidUpdate(prevProps)
        │
  ┌─────┴─────┐
  │  STEP 4   │
  │ Enzyme    │
  │ 适配器    │
  └─────┬─────┘
        │
  enzyme-adapter-react-16  ❌ 删除
  @cfaester/enzyme-adapter-react-18  ✅ 安装
  require().default  ← ESM→CJS 兼容
```

---

## 2. React 版本演进 16→17→18→19

### 为什么理解版本演进很重要？

面试和技术分享时，能讲清楚**每个版本解决了什么问题**是高级工程师的标志。

```
React 16 (2017.09) — "Fiber 重写"
├── 问题：React 15 的递归渲染会阻塞主线程（长列表卡顿）
├── 解决：Fiber 架构（可中断的渲染）但默认仍同步
├── 新增：Error Boundaries, Portals, Fragments, createRef, Context API
└── 影响：为未来的 Concurrent Mode 奠定架构基础

React 17 (2020.10) — "垫脚石版本"
├── 问题：React 16 的事件委托挂在 document 上，多版本 React 共存会冲突
├── 解决：事件委托改为挂在 root DOM 节点上
├── 新增：无新面向开发者的功能（全是内部改动）
├── 关键改动：移除事件池(Event Pooling), JSX transform 不再需要 import React
└── 影响：16→18 可以直接跳过 17（17 的改动是 18 的前置条件）

React 18 (2022.03) — "并发模式"
├── 问题：同步渲染下，大更新会阻塞用户交互（输入框卡顿）
├── 解决：Concurrent Rendering（可中断、可恢复的渲染）
├── 新增：createRoot, Automatic Batching, Transitions, Suspense for Data Fetching
├── 废弃：ReactDOM.render, componentWillMount/ReceiveProps/Update
└── 影响：React 18 的并发模式是 opt-in 的（用 createRoot 才启用）

React 19 (2024.12) — "Actions & Compiler"
├── 问题：数据变更(mutation)的 boilerplate 太多，hooks 优化(useMemo/useCallback)心智负担重
├── 解决：Actions (form handling), React Compiler (auto-memoization)
├── 新增：useActionState, useFormStatus, useOptimistic, use() hook
├── 移除：componentWillMount 等旧名（只保留 UNSAFE_ 前缀版本）
└── 影响：React 19 是真正移除废弃 API 的版本
```

### 关键洞察 / Key Insight

```
React 16 → 18 的升级本质上是：
  同步渲染 (Synchronous) → 并发渲染 (Concurrent)

这意味着：
  - render() 可能被中断然后重新开始
  - 组件可能在一次更新中 render 多次
  - "render 之前" 的生命周期不再安全（可能执行多次）

所以所有 componentWill* 都被废弃了——它们假设 render 只会发生一次。
```

---

## 3. 迁移前状态 / Pre-Migration State

### 需要升级的包

| Package                   | 当前版本 | 作用                                                 |
| ------------------------- | -------- | ---------------------------------------------------- |
| `react`                   | 16.14.0  | React 核心库 — 组件模型、虚拟 DOM diff、hooks        |
| `react-dom`               | 16.14.0  | React DOM 渲染器 — 将虚拟 DOM 渲染为真实 DOM         |
| `enzyme-adapter-react-16` | ^1.15.7  | Enzyme 测试适配器 — 让 Enzyme 理解 React 16 内部结构 |

### 不需要升级的包

| Package            | 版本    | 原因                                |
| ------------------ | ------- | ----------------------------------- |
| `react-redux`      | 7.2.9   | v7.1+ 已支持 React 18               |
| `react-router-dom` | 5.3.4   | v5.x 兼容 React 18（v6 是可选升级） |
| `prop-types`       | ^15.8.1 | 与 React 版本无直接耦合             |

### Baseline

```
Build: webpack 5.105.3 compiled successfully
Tests: 6 suites, 67 tests, all passing
```

---

## 4. Step 1: 升级核心包 / Upgrade Packages

### 4.1 逐包详解

#### ① react: 16.14.0 → ^18.3.1

```bash
npm install react@^18.3.0
```

| 属性                 | 说明                                                                                                                           |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| **是什么**           | React 核心库。包含组件模型(Component/PureComponent)、虚拟 DOM diff 算法(reconciler)、hooks(useState/useEffect 等)、Context API |
| **What**             | Core React library. Contains component model, virtual DOM reconciler, hooks, Context API                                       |
| **为什么升级**       | 获得 Concurrent Rendering、Automatic Batching、Transitions 等新特性                                                            |
| **Why upgrade**      | Enable Concurrent Rendering, Automatic Batching, Transitions                                                                   |
| **Breaking Changes** | 废弃 `componentWillMount`, `componentWillReceiveProps`, `componentWillUpdate`；Automatic Batching 改变了 setState 的批处理行为 |

#### ② react-dom: 16.14.0 → ^18.3.1

```bash
npm install react-dom@^18.3.0
```

| 属性                 | 说明                                                                                                 |
| -------------------- | ---------------------------------------------------------------------------------------------------- |
| **是什么**           | React 的 DOM 渲染器。负责将虚拟 DOM 转为真实 DOM 操作（createElement, setAttribute, appendChild 等） |
| **What**             | React's DOM renderer. Translates virtual DOM into real DOM operations                                |
| **为什么单独一个包** | React 核心是平台无关的。react-dom 是 Web 平台渲染器，react-native 是移动端渲染器                     |
| **Why separate**     | React core is platform-agnostic. react-dom is the web renderer, react-native is mobile               |
| **Breaking Changes** | `ReactDOM.render()` 废弃，新增 `createRoot()` 从 `react-dom/client` 导入                             |

### 4.2 一条命令升级

```bash
npm install react@^18.3.0 react-dom@^18.3.0
```

### 4.3 React 18 中的 Automatic Batching

```
这是升级后"免费"获得的最重要优化。

React 16 批处理行为：
  // 只在 React 事件处理函数中批处理
  function handleClick() {
    setCount(c => c + 1);  // 不立即渲染
    setFlag(f => !f);      // 不立即渲染
    // → 一次渲染 ✅ (batched)
  }

  // Promise、setTimeout、原生事件中不批处理
  setTimeout(() => {
    setCount(c => c + 1);  // 立即渲染！
    setFlag(f => !f);      // 又渲染一次！
    // → 两次渲染 ❌ (not batched)
  }, 0);

React 18 批处理行为：
  // 所有地方都自动批处理！
  setTimeout(() => {
    setCount(c => c + 1);  // 不立即渲染
    setFlag(f => !f);      // 不立即渲染
    // → 一次渲染 ✅ (auto-batched!)
  }, 0);

  // 如果确实需要立即渲染，用 flushSync：
  import { flushSync } from 'react-dom';
  flushSync(() => { setCount(c => c + 1); });  // 立即渲染
  flushSync(() => { setFlag(f => !f); });       // 立即渲染
```

---

## 5. Step 2: ReactDOM.render → createRoot

### 5.1 改动

```diff
  import React from 'react';
- import ReactDOM from 'react-dom';
+ import { createRoot } from 'react-dom/client';
  import { Provider } from 'react-redux';
  import store from './store';
  import App from './App';

- ReactDOM.render(
-   <Provider store={store}>
-     <App />
-   </Provider>,
-   document.getElementById('root')
- );
+ const root = createRoot(document.getElementById('root'));
+ root.render(
+   <Provider store={store}>
+     <App />
+   </Provider>
+ );
```

### 5.2 详细解释

| 问题                                   | 回答                                                                                                                                       |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **ReactDOM.render() 有什么问题？**     | 它使用「同步渲染」—— 一旦开始渲染就不能中断。对大型组件树，用户会感到界面卡顿                                                              |
| **createRoot() 解决了什么？**          | 启用「并发渲染」—— React 可以中断渲染去处理更高优先级的工作（如用户输入），然后再恢复渲染                                                  |
| **如果不改会怎样？**                   | React 18 仍能运行，但会在 console 显示 warning，且所有 React 18 新功能（auto batching, transitions）都不可用。等于花了升级成本但没获得收益 |
| **为什么从 'react-dom/client' 导入？** | React 18 把客户端渲染和服务端渲染的 API 分开了。`react-dom/client` 是浏览器专用，`react-dom/server` 是 SSR 专用。这让 tree shaking 更有效  |

### 5.3 createRoot 的额外能力

```js
const root = createRoot(document.getElementById("root"));

// 渲染
root.render(<App />);

// 卸载（替代 ReactDOM.unmountComponentAtNode）
root.unmount();

// 用于 hydration（SSR）场景，用 hydrateRoot 替代
import { hydrateRoot } from "react-dom/client";
hydrateRoot(document.getElementById("root"), <App />);
```

---

## 6. Step 3: 修复废弃生命周期 / Fix Deprecated Lifecycles

### 6.0 迁移策略

```
React 生命周期废弃时间线：

  React 16.3 (2018):  加了 UNSAFE_ 前缀版本，旧名称开始发 warning
  React 16.x:         两种写法并存
  React 17:           旧名称仍然工作（只是 warning）
  React 18:           旧名称仍然工作（warning 更明显）
  React 19:           旧名称被移除！只保留 UNSAFE_ 版本

  本次迁移策略：直接替换为安全的 class 生命周期
  （不用 UNSAFE_ 前缀，也不转 hooks —— hooks 留到 Exercise 5）
```

### 6.1 componentWillMount → componentDidMount

**涉及文件：** Dashboard.jsx, UserProfile.jsx

```diff
  class Dashboard extends Component {
-   componentWillMount() {
+   componentDidMount() {
      this.props.fetchAccounts();
      this.props.fetchNotifications();
    }
  }
```

| 问题                              | 回答                                                                                                       |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| **componentWillMount 何时调用？** | 在首次 `render()` 之前（DOM 还不存在）                                                                     |
| **componentDidMount 何时调用？**  | 在首次 `render()` 之后（DOM 已挂载）                                                                       |
| **为什么 Will 被废弃？**          | Concurrent Mode 下，render 可能被中断重来 → `componentWillMount` 可能执行多次 → 数据重复获取、订阅重复注册 |
| **Did 为什么安全？**              | `componentDidMount` 保证只在 DOM 挂载后调用一次。即使 render 被中断重来，Did 也只在最终成功挂载后才触发    |
| **数据获取受影响吗？**            | 不影响。即使从 WillMount 改到 DidMount，用户感知差异可忽略（都是 mount 后才看到数据）                      |

### 6.2 componentWillReceiveProps → componentDidUpdate

**涉及文件：** AccountDetails.jsx

```diff
- componentWillReceiveProps(nextProps) {
-   var currentId = this.props.match.params.id;
-   var nextId = nextProps.match.params.id;
-   if (nextId && nextId !== currentId) {
-     this.props.setSelectedAccount(nextId);
-   }
- }
+ componentDidUpdate(prevProps) {
+   var prevId = prevProps.match && prevProps.match.params
+     ? prevProps.match.params.id : null;
+   var currentId = this.props.match && this.props.match.params
+     ? this.props.match.params.id : null;
+   if (currentId && currentId !== prevId) {
+     this.props.setSelectedAccount(currentId);
+     this.props.fetchTransactions(currentId, 1, 10);
+   }
+ }
```

| 问题                            | 回答                                                                                                |
| ------------------------------- | --------------------------------------------------------------------------------------------------- |
| **WillReceiveProps 何时调用？** | 父组件 re-render 时调用，接收 `nextProps`（新 props）                                               |
| **DidUpdate 何时调用？**        | 组件更新完成后调用，接收 `prevProps`（旧 props）                                                    |
| **参数方向反了？**              | 是的！`WillReceiveProps(nextProps)` 用新值，`DidUpdate(prevProps)` 用旧值。代码逻辑需要反转比较方向 |
| **WillReceiveProps 最大的坑**   | 即使 props 没变，只要父组件 re-render 了就会触发。很多开发者以为"只有 props 变了才触发" → 导致 bug  |
| **DidUpdate 的注意事项**        | **必须有条件判断！** 如果在 DidUpdate 里无条件 setState 或 dispatch，会导致无限循环                 |

### 6.3 componentWillUpdate → componentDidUpdate

**涉及文件：** Modal.jsx, NotificationBanner.jsx

```diff
  // Modal.jsx
- componentWillUpdate(nextProps) {
-   if (nextProps.isOpen && !this.props.isOpen) {
-     document.body.style.overflow = 'hidden';
-   }
-   if (!nextProps.isOpen && this.props.isOpen) {
-     document.body.style.overflow = '';
-   }
- }
+ componentDidUpdate(prevProps) {
+   if (this.props.isOpen && !prevProps.isOpen) {
+     document.body.style.overflow = 'hidden';
+   }
+   if (!this.props.isOpen && prevProps.isOpen) {
+     document.body.style.overflow = '';
+   }
+ }
```

| 问题                              | 回答                                                                                                                                           |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| **WillUpdate 何时调用？**         | 在 re-render 之前（新 DOM 还没生成）                                                                                                           |
| **DidUpdate 何时调用？**          | 在 re-render 之后（新 DOM 已经生成）                                                                                                           |
| **为什么 Will 被废弃？**          | Concurrent Mode 下 render 可能中断 → WillUpdate 执行了但 render 没完成 → DOM 和状态不一致                                                      |
| **NotificationBanner 的特殊情况** | `componentWillUpdate` 里调用 `setState`。这在 WillUpdate 里本来就是**不安全**的（React 文档明确禁止）。迁移到 DidUpdate 反而修复了这个潜在问题 |

### 6.4 所有废弃生命周期的替代方案速查

```
┌──────────────────────────┬──────────────────────────┬────────────────────┐
│ 废弃的 (Deprecated)       │ Class 替代方案            │ Hooks 替代方案      │
│                          │ (本次 Exercise)           │ (Exercise 5)       │
├──────────────────────────┼──────────────────────────┼────────────────────┤
│ componentWillMount       │ componentDidMount        │ useEffect(fn, [])  │
│ componentWillReceiveProps│ componentDidUpdate       │ useEffect(fn, [dep])│
│                          │ 或 getDerivedStateFromProps│                   │
│ componentWillUpdate      │ componentDidUpdate       │ useEffect(fn, [dep])│
│                          │ 或 getSnapshotBeforeUpdate│                   │
└──────────────────────────┴──────────────────────────┴────────────────────┘

getDerivedStateFromProps — 适用场景：需要根据 props 同步更新 state（无副作用）
getSnapshotBeforeUpdate  — 适用场景：需要 DOM 更新前的信息（如滚动位置）
componentDidUpdate       — 适用场景：需要在 DOM 更新后执行副作用（如 fetch、DOM 操作）
```

---

## 7. Step 4: 修复 Enzyme 适配器 / Fix Enzyme Adapter

### 7.1 Enzyme 的困境

```
Enzyme 由 Airbnb 在 2015 年发布，是 React 测试的事实标准。
每个 React 版本需要对应的 adapter：

  React 15 → enzyme-adapter-react-15      ✅ 官方
  React 16 → enzyme-adapter-react-16      ✅ 官方
  React 17 → enzyme-adapter-react-17      ⚠️ 非官方 (@wojtekmaj)
  React 18 → ❌ 没有官方 adapter

原因：
  1. Enzyme 2020 年后基本停止维护（最后一次实质更新是 2019 年）
  2. React 18 的 Concurrent Rendering 改变了 React 内部结构
  3. Enzyme 深度依赖 React 内部 API（react-test-renderer 等）
  4. React 团队推荐迁移到 React Testing Library (RTL)

现实：
  - 大型项目有数千个 Enzyme 测试，不可能一次性迁移
  - 社区提供了非官方 adapter 作为过渡方案
  - 我们用 @cfaester/enzyme-adapter-react-18
```

### 7.2 安装步骤

```bash
# Step 1: 卸载旧 adapter
npm uninstall enzyme-adapter-react-16

# Step 2: 安装新 adapter
npm install --save-dev @cfaester/enzyme-adapter-react-18
```

| Package                             | 说明                                                                                           |
| ----------------------------------- | ---------------------------------------------------------------------------------------------- |
| `@cfaester/enzyme-adapter-react-18` | 社区维护的 Enzyme React 18 适配器。基于 react-shallow-renderer 实现，支持 shallow/mount/render |

### 7.3 更新 setupTests.js

```diff
  var Enzyme = require('enzyme');
- var Adapter = require('enzyme-adapter-react-16');
+ // 注意 .default — 此包用 ESM export，CommonJS require 需要 .default
+ var Adapter = require('@cfaester/enzyme-adapter-react-18').default;

  Enzyme.configure({ adapter: new Adapter() });
```

### 7.4 ESM vs CJS 兼容性问题

```
这个 .default 是一个非常常见的坑：

包的代码（ESM 格式）：
  export default class EnzymeAdapter extends ... { }

你的代码（CJS 格式）：
  var Adapter = require('...');
  // Adapter = { default: [Function: EnzymeAdapter] }  ← 不是类本身！
  // new Adapter() → TypeError: Adapter is not a constructor

正确写法：
  var Adapter = require('...').default;
  // Adapter = [Function: EnzymeAdapter]  ← 现在是类本身
  // new Adapter() → ✅ 正常工作

判断方法：
  如果 require() 返回一个有 .default 属性的对象 → 需要加 .default
  如果 require() 直接返回函数/类 → 不需要
```

---

## 8. Step 5: 验证 / Verification

### Build 结果

```
✅ webpack 5.105.3 compiled with 3 warnings
   main.f1bc7f7b.js (461 KiB) — React 18 比 React 16 大约 10KB
   main.9994c73e.css (10.9 KiB) — CSS 未变
   3 warnings: bundle size 提示（core-js polyfills）
```

### Tests 结果

```
✅ Test Suites: 6 passed, 6 total
✅ Tests:       67 passed, 67 total
✅ Time:        17.382 s
```

### 性能对比

```
                        React 16      React 18      变化
Build 产物 (JS)         451 KiB       461 KiB       +10 KiB (React 18 核心稍大)
Build 产物 (CSS)        10.9 KiB      10.9 KiB      不变
Tests                   67/67 ✅       67/67 ✅       不变
Build 时间              ~3.4s(cached)  ~3.4s(cached) 不变
```

---

## 9. 完整 Diff

### 9.1 package.json

```diff
  "dependencies": {
-   "react": "16.14.0",
+   "react": "^18.3.1",
-   "react-dom": "16.14.0",
+   "react-dom": "^18.3.1",
  },
  "devDependencies": {
+   "@cfaester/enzyme-adapter-react-18": "^0.8.0",
-   "enzyme-adapter-react-16": "^1.15.7",
  }
```

### 9.2 src/index.js

```diff
- import ReactDOM from 'react-dom';
+ import { createRoot } from 'react-dom/client';

- ReactDOM.render(
-   <Provider store={store}>
-     <App />
-   </Provider>,
-   document.getElementById('root')
- );
+ const root = createRoot(document.getElementById('root'));
+ root.render(
+   <Provider store={store}>
+     <App />
+   </Provider>
+ );
```

### 9.3 src/setupTests.js

```diff
- var Adapter = require('enzyme-adapter-react-16');
+ var Adapter = require('@cfaester/enzyme-adapter-react-18').default;
```

### 9.4 组件文件 (5 个生命周期修复)

```diff
  // Dashboard.jsx, UserProfile.jsx
- componentWillMount() {
+ componentDidMount() {

  // AccountDetails.jsx
- componentWillReceiveProps(nextProps) {
-   if (nextId && nextId !== currentId) {
+ componentDidUpdate(prevProps) {
+   if (currentId && currentId !== prevId) {

  // Modal.jsx
- componentWillUpdate(nextProps) {
-   if (nextProps.isOpen && !this.props.isOpen) {
+ componentDidUpdate(prevProps) {
+   if (this.props.isOpen && !prevProps.isOpen) {

  // NotificationBanner.jsx
- componentWillUpdate(nextProps) {
-   if (nextProps.notifications.length !== this.props.notifications.length) {
+ componentDidUpdate(prevProps) {
+   if (this.props.notifications.length !== prevProps.notifications.length) {
```

---

## 10. React 18 新特性总览

```
┌─────────────────────────────────────────────────────────────────────┐
│                      React 18 新特性全景                             │
├──────────────────┬──────────────────┬───────────────────────────────┤
│  本次使用 ✅      │  可选使用 ⭕      │  高级特性 🔷                   │
├──────────────────┼──────────────────┼───────────────────────────────┤
│                  │                  │                               │
│ createRoot()     │ useTransition()  │ Suspense for Data Fetching   │
│ 并发渲染入口     │ 标记低优先级更新  │ 组件级数据加载                 │
│                  │ 避免界面卡顿      │                               │
│ Automatic        │ useDeferredValue │ Streaming SSR                 │
│ Batching         │ 延迟非紧急值      │ 流式服务端渲染                 │
│ 所有场景自动     │ 类似 debounce    │ with Suspense                 │
│ 批处理 setState  │                  │                               │
│                  │ useId()          │ React Server Components       │
│ 废弃 API 移除    │ SSR hydration    │ 服务端组件（框架级特性）        │
│ componentWill*   │ 安全的唯一 ID    │                               │
│ → Did* 替代      │                  │ useSyncExternalStore          │
│                  │ StrictMode       │ 外部 store 同步                │
│                  │ 开发环境双重渲染  │ （Redux 等库内部使用）          │
│                  │ 检测副作用问题    │                               │
└──────────────────┴──────────────────┴───────────────────────────────┘
```

---

## 11. 常见问题与排错 / Troubleshooting

### Q1: Console 报 `ReactDOM.render is no longer supported in React 18`

**原因:** 仍在使用旧的 `ReactDOM.render()` API
**修复:** 改用 `createRoot()` (见 Step 2)

### Q2: `TypeError: Adapter is not a constructor`

**原因:** Enzyme adapter 用 ESM `export default`，CJS `require()` 需要 `.default`
**修复:** `var Adapter = require('@cfaester/enzyme-adapter-react-18').default;`

### Q3: 测试中 `setState` 后状态没更新

**原因:** React 18 的 Automatic Batching 改变了 setState 的时机
**修复:** 在测试中使用 `act()` 包裹状态更新：

```js
import { act } from "react-dom/test-utils";
act(() => {
  wrapper.find("button").simulate("click");
});
wrapper.update();
```

### Q4: StrictMode 下 useEffect 执行了两次

**原因:** React 18 StrictMode 在开发环境下会故意 double-invoke effects，检测副作用清理是否正确
**修复:** 这不是 bug，是 feature。确保你的 useEffect 有正确的 cleanup function：

```js
useEffect(() => {
  const sub = subscribe();
  return () => sub.unsubscribe(); // cleanup 必须正确
}, []);
```

### Q5: `enzyme-adapter-react-16` 安装报 peer dependency 冲突

**原因:** 旧 adapter 要求 `react@^16`，但已升级到 `react@18`
**修复:** 先 `npm uninstall enzyme-adapter-react-16`，再安装新 adapter

### Q6: `componentDidUpdate` 导致无限循环

**原因:** 在 `componentDidUpdate` 中无条件调用 `setState` 或 `dispatch`
**修复:** 必须有条件判断：

```js
componentDidUpdate(prevProps) {
  // ✅ 有条件
  if (this.props.id !== prevProps.id) {
    this.fetchData(this.props.id);
  }
  // ❌ 无条件 — 会无限循环！
  // this.setState({ ... });
}
```

---

## 12. 迁移 Checklist

### 必须完成 / Required

- [x] 升级 `react` → ^18.3.1
- [x] 升级 `react-dom` → ^18.3.1
- [x] `ReactDOM.render()` → `createRoot()` (src/index.js)
- [x] `componentWillMount` → `componentDidMount` (Dashboard.jsx)
- [x] `componentWillMount` → `componentDidMount` (UserProfile.jsx)
- [x] `componentWillReceiveProps` → `componentDidUpdate` (AccountDetails.jsx)
- [x] `componentWillUpdate` → `componentDidUpdate` (Modal.jsx)
- [x] `componentWillUpdate` → `componentDidUpdate` (NotificationBanner.jsx)
- [x] 替换 Enzyme adapter → `@cfaester/enzyme-adapter-react-18`
- [x] 更新 setupTests.js（注意 `.default`）
- [x] `npm run build` 通过 ✅
- [x] `npm test` — 67/67 通过 ✅

### 留到后续 Exercise

- [ ] Exercise 3: Enzyme → React Testing Library
- [ ] Exercise 5: Class components → Functional + Hooks
- [ ] Exercise 5: `connect()` HOC → `useSelector`/`useDispatch`
- [ ] Optional: 添加 `<StrictMode>` 包裹 `<App />`
- [ ] Optional: 使用 `useTransition` 优化页面切换

---

## 13. Growth Notes 成长笔记

### 面试/技术分享 Talking Points

1. **"为什么 React 要废弃 componentWillMount？"**
   → 因为 Concurrent Rendering 下 render 可能被中断重来，Will* 生命周期可能执行多次。Did* 只在最终完成后执行一次，更安全。

2. **"React 16→18 最大的变化是什么？"**
   → 从同步渲染到并发渲染。这不是新功能，是渲染架构的根本变化。createRoot() 是开关，Automatic Batching 是免费优化。

3. **"如何在大型银行项目中做 React 升级？"**
   → 分阶段：先升版本 + 修 breaking API → 再迁测试框架 → 最后转 hooks。每步独立验证，可回滚。不要试图一次全改。

4. **"Enzyme 和 RTL 的区别？"**
   → Enzyme 测试实现细节（state, instance method）；RTL 测试用户行为（点击、输入、看到什么）。RTL 是 React 官方推荐。

### 最容易踩的坑 Top 5

1. **componentDidUpdate 无条件 setState → 无限循环**
   必须有 `if (prevProps.x !== this.props.x)` 守卫

2. **Enzyme adapter ESM `.default` 问题**
   CJS require() 包含 ESM default export 的包需要 `.default`

3. **升级 React 但不改 ReactDOM.render**
   等于装了 React 18 但跑在 16 兼容模式，浪费升级成本

4. **componentWillReceiveProps 参数方向反转**
   Will 接收 `nextProps`（新值），Did 接收 `prevProps`（旧值），比较逻辑要反转

5. **React 18 StrictMode 双重渲染误以为是 bug**
   开发环境下 StrictMode 故意 double-invoke effects，检测副作用清理

### 自测 Quiz

**Q1:** React 18 中，以下代码会触发几次渲染？

```js
setTimeout(() => {
  setA(1);
  setB(2);
  setC(3);
}, 0);
```

<details><summary>Answer</summary>
**1 次。** React 18 的 Automatic Batching 在所有场景（包括 setTimeout、Promise、原生事件）中自动批处理。React 16 中会触发 3 次。
</details>

**Q2:** 以下代码有什么问题？

```js
componentDidUpdate() {
  this.props.fetchData(this.props.id);
}
```

<details><summary>Answer</summary>
**无限循环！** `fetchData` 会更新 store → 导致 re-render → 再次触发 `componentDidUpdate` → 再次 `fetchData`。必须加条件：`if (this.props.id !== prevProps.id)`。
</details>

**Q3:** `require('@some/esm-package')` 返回 `{ default: [Function] }`，你应该怎么处理？

<details><summary>Answer</summary>
加 `.default`：`require('@some/esm-package').default`。这是因为 ESM 的 `export default` 在 CJS require 中会被包裹为 `{ default: ... }` 对象。
</details>

**Q4:** React 16→18 可以跳过 React 17 吗？为什么？

<details><summary>Answer</summary>
**可以。** React 17 是"垫脚石版本"，无面向开发者的新功能。它的改动（事件委托改到 root 节点）是 18 的前置条件，但 16→18 直接升级时这些改动会一起生效。
</details>

---

## 附录: 改动文件清单 / Files Changed

| 文件                                                  | 改动类型 | 说明                                                        |
| ----------------------------------------------------- | -------- | ----------------------------------------------------------- |
| `package.json`                                        | 升级     | react/react-dom 16→18, enzyme adapter 更换                  |
| `src/index.js`                                        | 重写     | ReactDOM.render → createRoot                                |
| `src/setupTests.js`                                   | 更新     | enzyme-adapter-react-16 → @cfaester/enzyme-adapter-react-18 |
| `src/components/dashboard/Dashboard.jsx`              | 修复     | componentWillMount → componentDidMount                      |
| `src/components/profile/UserProfile.jsx`              | 修复     | componentWillMount → componentDidMount                      |
| `src/components/accounts/AccountDetails.jsx`          | 修复     | componentWillReceiveProps → componentDidUpdate              |
| `src/components/common/Modal.jsx`                     | 修复     | componentWillUpdate → componentDidUpdate                    |
| `src/components/notifications/NotificationBanner.jsx` | 修复     | componentWillUpdate → componentDidUpdate                    |
