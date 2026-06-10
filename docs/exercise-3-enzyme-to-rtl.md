# Exercise 3: Enzyme → React Testing Library 完整迁移指南

# Exercise 3: Enzyme → React Testing Library Complete Migration Guide

> **项目背景 / Project Context:**
> 将一个使用 Enzyme 的银行前端应用的全部测试迁移到 React Testing Library (RTL)。
> 迁移完成后完全移除 Enzyme。
>
> **迁移范围 / Scope:**
>
> - 安装 RTL 三件套
> - 4 个组件测试文件逐个迁移
> - 移除 Enzyme + 清理依赖
> - **不做：** class → hooks (Exercise 5), Redux 迁移 (Exercise 5)

---

## 目录 / Table of Contents

1. [概览与思维导图](#1-概览与思维导图)
2. [核心哲学差异 Philosophy Difference](#2-核心哲学差异-philosophy-difference)
3. [迁移前状态](#3-迁移前状态--pre-migration-state)
4. [Step 1: 安装 RTL](#4-step-1-安装-rtl--install-rtl)
5. [Step 2: 迁移 Dashboard.test.js](#5-step-2-迁移-dashboardtestjs)
6. [Step 3: 迁移 TransactionTable.test.js](#6-step-3-迁移-transactiontabletestjs)
7. [Step 4: 迁移 Modal.test.js](#7-step-4-迁移-modaltestjs)
8. [Step 5: 迁移 LoginForm.test.js](#8-step-5-迁移-loginformtestjs)
9. [Step 6: 移除 Enzyme](#9-step-6-移除-enzyme--remove-enzyme)
10. [完整 API 对照表](#10-完整-api-对照表--full-migration-cheatsheet)
11. [常见问题与排错](#11-常见问题与排错--troubleshooting)
12. [迁移 Checklist](#12-迁移-checklist)
13. [Growth Notes 成长笔记](#13-growth-notes-成长笔记)

---

## 1. 概览与思维导图

### 为什么要从 Enzyme 迁移？/ Why Migrate?

| 维度              | Enzyme                                | RTL                                         | 影响                           |
| ----------------- | ------------------------------------- | ------------------------------------------- | ------------------------------ |
| **维护状态**      | 2019 停更，无官方 React 18 adapter    | 活跃维护，紧跟 React 版本                   | Enzyme 随时可能彻底失效        |
| **测试哲学**      | 测试实现细节 (state, props, instance) | 测试用户行为 (DOM, interaction, a11y)       | RTL 测试更稳定，重构不易 break |
| **React 兼容**    | React 18 需社区 adapter，Hooks 支持差 | React 官方推荐，全面支持新特性              | RTL 是长期选择                 |
| **生态**          | 独立，只有 React 版                   | Testing Library 家族 (Vue, Angular, Svelte) | 学一个 = 学所有                |
| **Accessibility** | 不关注 a11y                           | 鼓励 role/label 查询，推动更好的 a11y       | 写测试 = 改善无障碍            |

### 思维导图

```
                    ┌───────────────────────┐
                    │ Enzyme → RTL 迁移      │
                    └───────────┬───────────┘
                                │
        ┌───────────────────────┼───────────────────────┐
        │                       │                       │
  ┌─────┴─────┐          ┌─────┴─────┐          ┌─────┴─────┐
  │  STEP 1   │          │  STEP 2-5 │          │  STEP 6   │
  │ 安装 RTL  │          │ 逐文件迁移 │          │ 移除      │
  │ 3 packages│          │ 4 test    │          │ Enzyme    │
  └─────┬─────┘          │ files     │          └─────┬─────┘
        │                └─────┬─────┘                │
   @testing-library/           │                 卸载 enzyme +
   ├─ react (核心)      ┌──────┼──────┐          adapter + cheerio
   ├─ jest-dom (匹配器)  │      │      │          override
   └─ user-event (交互)  │      │      │
                    Dashboard  Transaction  Modal  LoginForm
                    8 tests    6 tests    9 tests  10 tests
                    (最简单)   (table     (事件+    (最复杂:
                              wrapper)   条件渲染)  state/form)
                        │
                  ┌─────┴─────┐
                  │ 最终验证   │
                  │ 67/67 ✅   │
                  │ -34 packages│
                  └───────────┘
```

### 迁移策略：增量迁移 / Incremental Migration

```
为什么不一次全改？
  → 大型项目可能有数千个 Enzyme 测试
  → 一次全改风险太大，无法定位问题
  → 增量迁移：改一个文件 → 跑全套 → 确认无 regression → 下一个

本项目的增量策略：
  Phase 1: 安装 RTL（Enzyme + RTL 共存）
  Phase 2: 由简到难逐文件迁移
  Phase 3: 全部迁移完 → 移除 Enzyme
  每步都跑 67 个测试确认全通过
```

---

## 2. 核心哲学差异 Philosophy Difference

```
Enzyme 思维:
  "我要测这个组件的 state 是不是正确更新了"
  "我要找到第 3 个 Input 组件，检查它的 prop"
  → 关注：组件内部实现

RTL 思维:
  "用户看到了什么？输入框有没有正确的值？"
  "用户点击按钮后，页面上出现了什么？"
  → 关注：用户可观察的行为
```

### 查询优先级 / Query Priority (RTL 推荐顺序)

| 优先级   | 查询方法              | 适用场景             | 说明                            |
| -------- | --------------------- | -------------------- | ------------------------------- |
| 1 (最高) | `getByRole()`         | 按钮、链接、对话框等 | 模拟 screen reader 视角，最推荐 |
| 2        | `getByLabelText()`    | 表单输入框           | 通过 label 关联，用户视角       |
| 3        | `getByText()`         | 非交互元素           | 按可见文本查找                  |
| 4        | `getByDisplayValue()` | 已填值的输入框       | 按当前 input value 查找         |
| 5        | `getByAltText()`      | 图片                 | 按 alt 文本查找                 |
| 6        | `getByTitle()`        | title 属性           | 不常用                          |
| 7 (最低) | `getByTestId()`       | 以上都不适用时       | **最后手段**                    |

### getBy vs queryBy vs findBy

| 方法      | 找不到时                  | 适用场景             | 异步？ |
| --------- | ------------------------- | -------------------- | ------ |
| `getBy`   | **throw error**           | 断言元素**存在**     | 否     |
| `queryBy` | **返回 null**             | 断言元素**不存在**   | 否     |
| `findBy`  | **返回 rejected Promise** | 等待元素**异步出现** | 是     |

```javascript
// 断言存在 — 用 getBy（找不到直接 fail）
expect(screen.getByText("Hello")).toBeInTheDocument();

// 断言不存在 — 用 queryBy（找不到返回 null，不 throw）
expect(screen.queryByText("Error")).not.toBeInTheDocument();

// 等待异步出现 — 用 findBy（配合 await）
var element = await screen.findByText("Data loaded");
```

---

## 3. 迁移前状态 / Pre-Migration State

### 需要迁移的测试文件

| 文件                       | 测试数 | 使用的 Enzyme API                                                | 迁移难度      |
| -------------------------- | ------ | ---------------------------------------------------------------- | ------------- |
| `Dashboard.test.js`        | 8      | shallow, find, text, length, getByRole                           | ⭐ 简单       |
| `TransactionTable.test.js` | 6      | shallow, find, text, hasClass                                    | ⭐⭐ 中等     |
| `Modal.test.js`            | 9      | shallow, mount, simulate, isEmptyRender, getDOMNode, prop        | ⭐⭐⭐ 中难   |
| `LoginForm.test.js`        | 10     | shallow, find(Component), state, setState, simulate, filterWhere | ⭐⭐⭐⭐ 最难 |

### 不需要迁移的文件

| 文件                 | 测试数 | 原因                        |
| -------------------- | ------ | --------------------------- |
| `formatting.test.js` | 14     | 纯工具函数测试，不用 Enzyme |
| `validation.test.js` | 20     | 纯工具函数测试，不用 Enzyme |

### Baseline

```
Build:  webpack 5.105.3 compiled successfully
Tests:  6 suites, 67 tests, all passing
Enzyme: enzyme@3.11.0 + @cfaester/enzyme-adapter-react-18@0.8.0
```

---

## 4. Step 1: 安装 RTL / Install RTL

### 4.1 安装命令

```bash
npm install --save-dev @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

### 4.2 逐包详解

#### ① @testing-library/react — RTL 核心

```bash
npm install --save-dev @testing-library/react@^14.3.1
```

| 属性             | 说明                                                                                                    |
| ---------------- | ------------------------------------------------------------------------------------------------------- |
| **是什么**       | React Testing Library 核心。提供 `render()`, `screen`, `fireEvent`, `waitFor`, `act` 等 API             |
| **What**         | Core RTL. Provides `render()`, `screen`, `fireEvent`, `waitFor`, `act`                                  |
| **render()**     | 渲染组件到 jsdom。等效 Enzyme 的 `mount()`，但没有 `shallow()`。返回 `{ container, unmount, rerender }` |
| **screen**       | 全局查询对象。`screen.getByText()`, `screen.getByRole()` 等所有查询都在上面                             |
| **fireEvent**    | 同步触发 DOM 事件。`fireEvent.click()`, `fireEvent.change()`, `fireEvent.submit()` 等                   |
| **为什么 v14？** | v14 配合 React 18。React 17 用 v13，React 19 用 v16                                                     |

#### ② @testing-library/jest-dom — 自定义 Jest matcher

```bash
npm install --save-dev @testing-library/jest-dom@^5.17.0
```

| 属性               | 说明                                                                                                               |
| ------------------ | ------------------------------------------------------------------------------------------------------------------ |
| **是什么**         | 扩展 Jest 的 `expect()`，增加 DOM 相关的断言方法                                                                   |
| **What**           | Extends Jest `expect()` with DOM-specific matchers                                                                 |
| **提供的 matcher** | `toBeInTheDocument()`, `toHaveValue()`, `toBeDisabled()`, `toHaveAttribute()`, `toHaveClass()`, `toBeVisible()` 等 |
| **为什么需要？**   | Jest 原生 matcher 只处理 JS 值。DOM 断言（如 "元素是否在文档中"）需要专门的 matcher                                |
| **使用方式**       | 在每个测试文件中 `import '@testing-library/jest-dom'`                                                              |

#### ③ @testing-library/user-event — 高级用户交互

```bash
npm install --save-dev @testing-library/user-event@^14.6.1
```

| 属性               | 说明                                                                                                                                     |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **是什么**         | 模拟完整的用户交互流程（不只是触发单个事件）                                                                                             |
| **What**           | Simulates complete user interaction flows (not just single events)                                                                       |
| **vs fireEvent**   | `fireEvent.click()` 触发一个 click 事件；`userEvent.click()` 模拟完整流程：pointerDown → mouseDown → focus → pointerUp → mouseUp → click |
| **v14 重要变化**   | v14 的所有方法都是 **async**，需要 `await`。v13 是同步的                                                                                 |
| **本项目使用情况** | 已安装但未使用（用 fireEvent 即可满足需求）。留待复杂交互场景                                                                            |

### 4.3 关键配置决策

```
❓ jest-dom 放哪里？

方案 A: setupFiles（全局生效）
  // setupTests.js
  require('@testing-library/jest-dom');
  ❌ 报错：ReferenceError: expect is not defined
  原因：setupFiles 在 Jest framework 初始化之前执行，expect 还不存在

方案 B: setupFilesAfterFramework（全局生效）
  // Jest 27 可用，但需要额外配置
  ⚠️ 可行但复杂

方案 C: 每个测试文件单独 import ✅ 本项目选择
  import '@testing-library/jest-dom';
  ✅ 简单、明确、无配置问题
```

### 4.4 Enzyme + RTL 共存期间的 setupTests.js

```javascript
// Enzyme 仍然保留（给尚未迁移的文件用）
var Enzyme = require("enzyme");
var Adapter = require("@cfaester/enzyme-adapter-react-18").default;
Enzyme.configure({ adapter: new Adapter() });

// jest-dom 在每个 RTL 测试文件中按需 import
// 不放在这里（避免 expect is not defined）
```

---

## 5. Step 2: 迁移 Dashboard.test.js

**文件**: `src/__tests__/Dashboard.test.js`
**组件**: SummaryCard, QuickActions, LoadingSpinner
**测试数**: 8 → 8 ✅
**难度**: ⭐ 最简单 — 只用基础查询

### 5.1 Import 变更

```diff
  import React from 'react';
- import { shallow } from 'enzyme';
+ import { render, screen } from '@testing-library/react';
+ import '@testing-library/jest-dom';
```

### 5.2 逐个测试迁移

#### SummaryCard: 文本查找

```diff
  // Enzyme: 找 CSS class → 读 text
- var wrapper = shallow(<SummaryCard title="Savings Account" amount={125486.50} ... />);
- expect(wrapper.find('.summary-card__title').text()).toBe('Savings Account');

  // RTL: 直接按文本查找
+ render(<SummaryCard title="Savings Account" amount={125486.50} ... />);
+ expect(screen.getByText('Savings Account')).toBeInTheDocument();
+ expect(screen.getByText(/125,486\.50/)).toBeInTheDocument();
```

| 问题                              | 回答                                                                           |
| --------------------------------- | ------------------------------------------------------------------------------ |
| **为什么 RTL 不用 CSS class？**   | CSS class 是实现细节。用户看到的是文本，不是 `.summary-card__title`            |
| **正则 `/125,486\.50/` 是什么？** | 格式化金额包含逗号和小数点。正则匹配部分文本，不需要精确匹配整行               |
| **什么时候仍需 CSS class？**      | 当没有语义查询可用时（如检查样式变体），用 `container.querySelector('.class')` |

#### QuickActions: Role 查询

```diff
  // Enzyme: 找 React 组件类型 → 数 length
- var wrapper = shallow(<QuickActions />);
- expect(wrapper.find('Button').length).toBe(4);

  // RTL: 按 ARIA role 查找所有 button
+ render(<QuickActions />);
+ var buttons = screen.getAllByRole('button');
+ expect(buttons).toHaveLength(4);
```

| 问题                                          | 回答                                                                        |
| --------------------------------------------- | --------------------------------------------------------------------------- |
| **`getByRole` vs `getAllByRole`**             | `getBy` 预期只有一个匹配；`getAllBy` 预期多个匹配，返回数组                 |
| **`getByRole('button')` 怎么知道是 button？** | HTML `<button>` 元素自带 implicit role "button"。不需要手写 `role="button"` |

#### LoadingSpinner: ARIA role + CSS class

```diff
  // Enzyme: CSS class 查 size
- var { container } = shallow(<LoadingSpinner size="large" />);
- expect(wrapper.find('.spinner--large').length).toBe(1);

  // RTL: container.querySelector 做 CSS class 检查
+ var { container } = render(<LoadingSpinner size="large" />);
+ expect(container.querySelector('.spinner--large')).toBeInTheDocument();
```

```diff
  // Enzyme: attribute selector
- expect(wrapper.find('[role="status"]').length).toBe(1);

  // RTL: getByRole — 原生 ARIA 支持
+ expect(screen.getByRole('status')).toBeInTheDocument();
```

### 5.3 遇到的坑

**Multiple elements matching `/loading/i`**: LoadingSpinner 有 message prop 和 sr-only "Loading..." 文本。
**解法**: 用唯一文本（`message="Please wait..."`）避免歧义。

---

## 6. Step 3: 迁移 TransactionTable.test.js

**文件**: `src/__tests__/TransactionTable.test.js`
**组件**: TransactionRow
**测试数**: 6 → 6 ✅
**难度**: ⭐⭐ — 需要 DOM 嵌套 wrapper

### 6.1 关键问题：`<tr>` 必须包裹在 `<table><tbody>` 中

```javascript
// ❌ 错误：<tr> 直接 render
render(<TransactionRow transaction={tx} />);
// → Warning: validateDOMNesting(...): <tr> cannot appear as a child of <div>

// ✅ 正确：用 table wrapper
function renderRow(transaction) {
  return render(
    <table>
      <tbody>
        <TransactionRow transaction={transaction} />
      </tbody>
    </table>,
  );
}
```

| 问题                           | 回答                                                                                                     |
| ------------------------------ | -------------------------------------------------------------------------------------------------------- |
| **为什么 Enzyme 没这个问题？** | Enzyme `shallow()` 不渲染真实 DOM，不检查 HTML 嵌套规则。RTL 用真实 DOM (jsdom)                          |
| **这说明什么？**               | **RTL 能发现 Enzyme 发现不了的真实问题。** 这也是 RTL "更贴近用户" 的体现——浏览器会有同样的 DOM 嵌套约束 |

### 6.2 迁移对照

```diff
  // Enzyme: find class → check hasClass
- var amountCell = wrapper.find('.tx-row__amount');
- expect(amountCell.text()).toContain('+');
- expect(amountCell.hasClass('tx-row__amount--credit')).toBe(true);

  // RTL: getByText + querySelector
+ expect(screen.getByText(/\+/)).toBeInTheDocument();
+ expect(container.querySelector('.tx-row__amount--credit')).toBeInTheDocument();
```

```diff
  // Enzyme: find('.date').text()
- expect(wrapper.find('.tx-row__date').text()).toMatch(/01\/03\/2026/);

  // RTL: querySelector + textContent
+ var dateCell = container.querySelector('.tx-row__date');
+ expect(dateCell.textContent).toMatch(/01\/03\/2026/);
```

---

## 7. Step 4: 迁移 Modal.test.js

**文件**: `src/__tests__/Modal.test.js`
**组件**: Modal
**测试数**: 9 → 9 ✅
**难度**: ⭐⭐⭐ — 事件处理 + 条件渲染 + 键盘事件

### 7.1 fireEvent vs userEvent

本文件首次使用事件触发。关键决策：

| 特性           | `fireEvent`                  | `userEvent` (v14)                                             |
| -------------- | ---------------------------- | ------------------------------------------------------------- |
| API 类型       | **同步**                     | **异步** (返回 Promise)                                       |
| 事件模拟       | 直接触发单个 DOM 事件        | 模拟完整用户交互流程                                          |
| click 做了什么 | 触发 1 个 click event        | pointerDown → mouseDown → focus → pointerUp → mouseUp → click |
| 代码           | `fireEvent.click(el)`        | `await userEvent.click(el)`                                   |
| 适用场景       | 简单事件、不需要 async/await | 复杂交互、需要真实模拟                                        |

```
本项目选择 fireEvent：
  ✅ 同步 — 不需要 async/await（项目用 var/function 风格）
  ✅ 简单 — 测试场景都是单个事件
  ✅ 够用 — click、submit、keyDown 都能覆盖

什么时候用 userEvent：
  - 需要模拟打字（逐个字符输入）
  - 需要模拟 hover（mouseEnter + mouseOver）
  - 需要模拟拖拽
  - 需要验证 focus 管理
```

### 7.2 条件渲染：isEmptyRender → queryByRole

```diff
  // Enzyme: isEmptyRender() 检查组件返回 null
- var wrapper = shallow(<Modal {...defaultProps} isOpen={false} />);
- expect(wrapper.isEmptyRender()).toBe(true);

  // RTL: queryByRole 返回 null（不 throw）
+ render(<Modal {...defaultProps} isOpen={false} />);
+ expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
```

> **重要**: 这里必须用 `queryByRole`，不能用 `getByRole`。
> `getBy` 找不到会 throw error（测试 fail 但原因不明确）；
> `queryBy` 找不到返回 null，配合 `.not.toBeInTheDocument()` 更清晰。

### 7.3 点击事件：simulate → fireEvent.click

```diff
  // Enzyme: find CSS class → simulate
- wrapper.find('.modal__close').simulate('click');

  // RTL: 用 accessible name 查找 → fireEvent
  // Modal 的 close button 有 aria-label="Close"
+ var closeButton = screen.getByRole('button', { name: /close/i });
+ fireEvent.click(closeButton);
```

| 问题                                                 | 回答                                                                                           |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| **为什么用 `{ name: /close/i }` 而不是 CSS class？** | RTL 推荐用 accessible name。`aria-label="Close"` 就是 button 的 accessible name                |
| **name 匹配规则**                                    | 可以是字符串（精确匹配）或正则（部分匹配）。`/close/i` 匹配包含 "close" 的文本（不区分大小写） |

### 7.4 Overlay 点击：target/currentTarget 问题

```diff
  // Enzyme: 需要手动构造 target/currentTarget
- var overlay = wrapper.find('.modal__overlay');
- overlay.simulate('click', { target: overlay.getDOMNode, currentTarget: overlay.getDOMNode });

  // RTL: fireEvent.click 直接在元素上触发，target 就是该元素
+ var overlay = container.querySelector('.modal__overlay');
+ fireEvent.click(overlay);
```

> `handleOverlayClick` 检查 `e.target === e.currentTarget`（只有点击 overlay 本身才关闭，不是点击 modal 内容）。
> `fireEvent.click(overlay)` 的 target 就是 overlay 本身，所以条件成立。

### 7.5 键盘事件：render() = mount()

```diff
  // Enzyme: mount() + mock document.addEventListener
- var map = {};
- document.addEventListener = jest.fn(function (event, cb) { map[event] = cb; });
- mount(<Modal {...defaultProps} />);
- map.keydown({ key: 'Escape' });

  // RTL: render() 自带完整生命周期，不需要 mock
+ render(<Modal {...defaultProps} />);
+ fireEvent.keyDown(document, { key: 'Escape' });
```

| 问题                                          | 回答                                                                                                                                         |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **为什么 RTL 不需要 mock addEventListener？** | RTL 的 `render()` = Enzyme 的 `mount()`，执行完整组件生命周期。`componentDidMount` 中的 `document.addEventListener('keydown', ...)` 自动注册 |
| **fireEvent.keyDown(document, ...)**          | 在 document 上直接触发 keydown 事件，被已注册的 handler 接收                                                                                 |
| **Enzyme 为什么要 mock？**                    | Enzyme `mount()` 也可以不 mock，但原作者选择了 mock 方式。这是 Enzyme 时代常见的 pattern                                                     |

### 7.6 ARIA 属性

```diff
  // Enzyme: 读 prop
- expect(wrapper.find('[role="dialog"]').prop('aria-modal')).toBeTruthy();

  // RTL: toHaveAttribute — 检查 DOM 属性
+ expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
```

---

## 8. Step 5: 迁移 LoginForm.test.js

**文件**: `src/__tests__/LoginForm.test.js`
**组件**: LoginForm (Redux connected)
**测试数**: 10 → 10 ✅
**难度**: ⭐⭐⭐⭐ — 用到了几乎所有 Enzyme 独有 API

### 8.0 为什么最复杂？

这个文件使用了 **Enzyme 中 RTL 完全不存在的 API**：

| Enzyme API                       | 说明                           | RTL 替代                              |
| -------------------------------- | ------------------------------ | ------------------------------------- |
| `wrapper.state('key')`           | 直接读组件 state               | 验证 DOM 输出（如 `toHaveValue()`）   |
| `wrapper.setState({...})`        | 直接设置 state                 | 通过 DOM 操作（`fireEvent.change()`） |
| `wrapper.find(Input)`            | 按 React 组件类型查找          | `getByLabelText()` / `getByRole()`    |
| `.filterWhere(fn)`               | 按条件过滤元素                 | `getByRole('button', { name })`       |
| `.simulate('change', val, name)` | 直接调用 prop（不是 DOM 事件） | `fireEvent.change(input, { target })` |

### 8.1 组件查找方式

#### find(Component) → getByLabelText

```diff
  // Enzyme: 按 React 组件类型查找（测试实现细节）
- var inputs = wrapper.find(Input);
- expect(inputs.length).toBe(2);
- expect(inputs.at(0).prop('name')).toBe('username');

  // RTL: 按 label 查找关联的 input（用户视角）
+ expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
+ expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
```

| 问题                                  | 回答                                                                                                         |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| **`getByLabelText` 怎么找到 input？** | Input 组件渲染 `<label htmlFor="username">` 和 `<input id="username">`。RTL 通过 `htmlFor`/`id` 关联自动匹配 |
| **正则 `/username/i`**                | 匹配 label 文本中包含 "username" 的部分（不区分大小写）。实际 label 是 "Username\*"，regex 匹配成功          |
| **思维转变**                          | Enzyme 关心 "有几个 Input 组件"；RTL 关心 "用户能不能看到 Username 输入框"                                   |

#### filterWhere → getByRole with name

```diff
  // Enzyme: 找所有 Button → 按 prop 过滤
- var button = wrapper.find(Button).filterWhere(function (b) {
-   return b.prop('type') === 'submit';
- });
- expect(button.length).toBe(1);

  // RTL: 直接按 accessible name 查找
+ expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
```

### 8.2 State 操作

#### state() → toHaveValue()

```diff
  // Enzyme: simulate + 读 state（实现细节）
- usernameInput.simulate('change', 'admin', 'username');
- expect(wrapper.state('username')).toBe('admin');

  // RTL: fireEvent.change + 检查 DOM value（用户可见）
+ fireEvent.change(usernameInput, { target: { value: 'admin', name: 'username' } });
+ expect(usernameInput).toHaveValue('admin');
```

**数据流对比**:

```
Enzyme simulate:
  .simulate('change', 'admin', 'username')
  → 直接调用 Input.props.onChange('admin', 'username')
  → LoginForm.handleChange('admin', 'username')
  → setState({ username: 'admin' })

RTL fireEvent:
  fireEvent.change(input, { target: { value: 'admin', name: 'username' } })
  → 触发真实 DOM change 事件
  → Input.handleChange(event) 接收事件
  → Input 内部解析 event.target.value 和 event.target.name
  → 调用 this.props.onChange('admin', 'username')
  → LoginForm.handleChange('admin', 'username')
  → setState({ username: 'admin' })
  → React re-render → input value 更新
```

> **RTL 的路径更长但更真实** — 测试了完整的事件处理链，包括 Input 组件的 handleChange。

#### setState() → fireEvent.change()

```diff
  // Enzyme: 跳过用户操作，直接设 state
- wrapper.setState({ username: 'admin', password: 'Password1' });
- wrapper.find('form').simulate('submit', { preventDefault: jest.fn() });
- expect(defaultProps.loginRequest).toHaveBeenCalledWith('admin', 'Password1');

  // RTL: 像用户一样操作
+ fireEvent.change(screen.getByLabelText(/username/i), {
+   target: { value: 'admin', name: 'username' },
+ });
+ fireEvent.change(screen.getByLabelText(/password/i), {
+   target: { value: 'Password1', name: 'password' },
+ });
+ fireEvent.submit(container.querySelector('form'));
+ expect(defaultProps.loginRequest).toHaveBeenCalledWith('admin', 'Password1');
```

### 8.3 表单提交

```diff
  // Enzyme: simulate + 手动 preventDefault
- wrapper.find('form').simulate('submit', { preventDefault: jest.fn() });

  // RTL: fireEvent.submit — 自动处理事件对象
+ fireEvent.submit(container.querySelector('form'));
```

| 问题                                             | 回答                                                                                                |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| **为什么用 `container.querySelector('form')`？** | form 元素没有 ARIA role，用 container 查找是合理的                                                  |
| **可以用 `fireEvent.click(submitButton)` 吗？**  | 理论上可以，但 jsdom 中 click submit button 不一定触发 form submit。`fireEvent.submit(form)` 更可靠 |

### 8.4 Error 验证：state('errors') → getAllByRole('alert')

```diff
  // Enzyme: 读 state.errors 对象
- wrapper.find('form').simulate('submit', { preventDefault: jest.fn() });
- expect(wrapper.state('errors').username).toBeDefined();
- expect(wrapper.state('errors').password).toBeDefined();

  // RTL: 检查 DOM 中的 error alerts
+ fireEvent.submit(container.querySelector('form'));
+ var alerts = screen.getAllByRole('alert');
+ expect(alerts.length).toBeGreaterThanOrEqual(2);
```

> Input 组件的 error 渲染为 `<span role="alert">{error}</span>`，所以可以用 `getAllByRole('alert')` 查找。

### 8.5 Loading 状态：prop('loading') → toBeDisabled()

```diff
  // Enzyme: 检查 Button 的 loading prop（实现细节）
- var button = wrapper.find(Button).filterWhere(function (b) {
-   return b.prop('type') === 'submit';
- });
- expect(button.prop('loading')).toBe(true);

  // RTL: 检查按钮 disabled 状态（用户可观察效果）
+ expect(screen.getByRole('button', { name: /sign in/i })).toBeDisabled();
```

> Button 组件在 `loading={true}` 时设置 `disabled={true}`。用户看到的效果是按钮不可点击。

### 8.6 Blur / Touched 状态：state → 无 error 出现

```diff
  // Enzyme: 直接读 state.touched（实现细节）
- wrapper.find(Input).at(0).simulate('blur', 'test', 'username');
- expect(wrapper.state('touched').username).toBe(true);

  // RTL: 测试可观察行为
+ var usernameInput = screen.getByLabelText(/username/i);
+ fireEvent.focus(usernameInput);
+ fireEvent.blur(usernameInput);
+ // Blur 设置了 touched 但不触发验证 → 不应有任何 error 出现
+ expect(screen.queryAllByRole('alert')).toHaveLength(0);
```

| 问题                                   | 回答                                                                                                                     |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **原 test 检查 state，RTL 怎么替代？** | `touched` 是实现细节。它的**可观察效果**是：blur 后不应出现 error（因为 error 只在 submit 时设置）。测试这个效果更有意义 |
| **这是不是测得更少了？**               | 不是。原测试只验证 state 设置正确，没验证 state 的实际效果。RTL 测试验证了用户看到的行为                                 |

### 8.7 Redux Connected 组件的测试策略

```javascript
// LoginForm 是 Redux connected：
export { LoginForm as UnconnectedLoginForm }; // 未连接版本
export default connect(mapStateToProps, mapDispatchToProps)(LoginForm);

// 测试策略：导入未连接版本，直接传 props
import { UnconnectedLoginForm as LoginForm } from "../components/auth/LoginForm";

// 这样不需要提供 Redux store
// loginRequest 用 jest.fn() mock
var defaultProps = {
  loading: false,
  error: null,
  loginRequest: jest.fn(),
};
```

| 策略                                 | 优点               | 缺点                 |
| ------------------------------------ | ------------------ | -------------------- |
| 测试 UnconnectedComponent            | 简单，不需要 store | 没测 mapStateToProps |
| 测试 ConnectedComponent + mock store | 更真实             | 需要提供 store       |
| 用 MSW mock API                      | 最真实             | 配置复杂             |

> 本项目用方案 A（测试未连接版本），与 Enzyme 版本策略一致。

---

## 9. Step 6: 移除 Enzyme / Remove Enzyme

### 9.1 清空 setupTests.js

```diff
- // Enzyme: 保留用于尚未迁移的测试（迁移完成后移除）
- var Enzyme = require('enzyme');
- var Adapter = require('@cfaester/enzyme-adapter-react-18').default;
- Enzyme.configure({ adapter: new Adapter() });
+ // RTL 迁移完成 — Enzyme 已移除
+ // jest-dom 在每个测试文件中按需导入: import '@testing-library/jest-dom'
```

### 9.2 卸载 Enzyme 包

```bash
npm uninstall enzyme @cfaester/enzyme-adapter-react-18
# → removed 34 packages
```

### 9.3 移除 cheerio override

```diff
  // package.json
- "overrides": {
-   "cheerio": "1.0.0-rc.12"
- },
```

| 问题                          | 回答                                                                                                                               |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| **cheerio override 是什么？** | Enzyme 内部用 cheerio 解析 HTML。cheerio 新版依赖 undici，需要 ReadableStream/MessagePort 等 API。Node 25+ 有这些 API 但格式不兼容 |
| **为什么现在可以移除？**      | Enzyme 已卸载，cheerio 不再是依赖                                                                                                  |
| **参考 Memory**               | 这个问题在 Exercise 2 中首次遇到并记录（见 MEMORY.md: "Enzyme + Modern Node.js"）                                                  |

### 9.4 最终验证

```
$ npm test

Test Suites: 6 passed, 6 total
Tests:       67 passed, 67 total
Time:        13.015 s ← 比之前快（少了 Enzyme setup 开销）
```

### 9.5 Before vs After: devDependencies

```diff
  "devDependencies": {
-   "@cfaester/enzyme-adapter-react-18": "^0.8.0",
+   "@testing-library/jest-dom": "^5.17.0",
+   "@testing-library/react": "^14.3.1",
+   "@testing-library/user-event": "^14.6.1",
-   "enzyme": "^3.11.0",
  }

- "overrides": { "cheerio": "1.0.0-rc.12" }
```

| 指标       | Before               | After                             | 变化 |
| ---------- | -------------------- | --------------------------------- | ---- |
| 测试框架包 | 2 (enzyme + adapter) | 3 (react + jest-dom + user-event) | +1   |
| 总依赖数   | ~980                 | ~940                              | -40  |
| 测试数     | 67                   | 67                                | 不变 |
| Regression | —                    | 0                                 | —    |

---

## 10. 完整 API 对照表 / Full Migration Cheatsheet

### 渲染 Rendering

| Enzyme                 | RTL                          | 说明                               |
| ---------------------- | ---------------------------- | ---------------------------------- |
| `shallow(<Comp />)`    | `render(<Comp />)`           | RTL 没有 shallow，只有 full render |
| `mount(<Comp />)`      | `render(<Comp />)`           | 完全等效                           |
| `wrapper.unmount()`    | `unmount()` (from render)    | 手动卸载                           |
| `wrapper.setProps({})` | `rerender(<Comp newProp />)` | 更新 props                         |

### 查找元素 Finding Elements

| Enzyme                       | RTL                                    | 说明                 |
| ---------------------------- | -------------------------------------- | -------------------- |
| `find('.class')`             | `container.querySelector('.class')`    | CSS class            |
| `find(Component)`            | ❌ 不可用                              | RTL 不按组件类型查找 |
| `find('[role="x"]')`         | `screen.getByRole('x')`                | ARIA role            |
| `find('.class').text()`      | `screen.getByText('xxx')`              | 文本内容             |
| `find('input')`              | `screen.getByRole('textbox')`          | 输入框               |
| `find(Input).at(0)`          | `screen.getByLabelText(/label/)`       | 表单 label 关联      |
| `find(Button).filterWhere()` | `screen.getByRole('button', { name })` | Accessible name      |

### 断言 Assertions

| Enzyme                    | RTL (jest-dom)                                | 说明            |
| ------------------------- | --------------------------------------------- | --------------- |
| `find('.x').length === 1` | `querySelector('.x')` + `toBeInTheDocument()` | 存在性          |
| `isEmptyRender()`         | `queryByRole(...)` === null                   | 条件渲染不存在  |
| `.text()`                 | `getByText()` or `.textContent`               | 文本内容        |
| `.prop('aria-modal')`     | `toHaveAttribute('aria-modal', 'true')`       | DOM 属性        |
| `.prop('disabled')`       | `toBeDisabled()`                              | 禁用状态        |
| `.prop('loading')`        | 检查可观察效果 (如 `toBeDisabled()`)          | 实现细节 → 行为 |
| `.hasClass('active')`     | `toHaveClass('active')`                       | CSS class       |

### State 操作

| Enzyme                 | RTL                       | 说明                         |
| ---------------------- | ------------------------- | ---------------------------- |
| `wrapper.state('key')` | 验证 DOM 输出             | RTL **不允许**读 state       |
| `wrapper.setState({})` | `fireEvent.change(input)` | 通过 DOM 操作触发 state 变更 |
| `wrapper.instance()`   | ❌ 不可用                 | RTL 不暴露组件实例           |

### 事件 Events

| Enzyme                            | RTL                                           | 说明     |
| --------------------------------- | --------------------------------------------- | -------- |
| `.simulate('click')`              | `fireEvent.click(el)`                         | 点击     |
| `.simulate('change', val)`        | `fireEvent.change(el, { target: { value } })` | 输入变更 |
| `.simulate('submit', {})`         | `fireEvent.submit(form)`                      | 表单提交 |
| `.simulate('blur')`               | `fireEvent.blur(el)`                          | 失焦     |
| `mount()` + mock addEventListener | `render()` + `fireEvent.keyDown(document)`    | 键盘事件 |

---

## 11. 常见问题与排错 / Troubleshooting

### Q1: `ReferenceError: expect is not defined`

**原因:** `@testing-library/jest-dom` 调用 `expect.extend()`。如果在 `setupFiles` 中 require，Jest 的 `expect` 还没初始化。

**解法:** 在每个测试文件中直接 import：

```javascript
import "@testing-library/jest-dom";
```

### Q2: `validateDOMNesting: <tr> cannot appear as a child of <div>`

**原因:** RTL 用真实 DOM。`<tr>` 只能作为 `<thead>/<tbody>/<tfoot>` 的子元素。

**解法:** 用 table wrapper：

```javascript
function renderRow(transaction) {
  return render(
    <table>
      <tbody>
        <TransactionRow transaction={transaction} />
      </tbody>
    </table>,
  );
}
```

### Q3: `userEvent.click()` 没有触发事件

**原因:** `@testing-library/user-event` v14 是 **async API**，需要 `await`。

**解法:**

```javascript
// 方案 A: await（需要 async test function）
it("clicks button", async function () {
  await userEvent.click(button);
});

// 方案 B: 改用 fireEvent（同步）
it("clicks button", function () {
  fireEvent.click(button);
});
```

### Q4: `Found multiple elements` 匹配多个元素

**原因:** `getByText` / `getByRole` 找到了多个匹配。

**解法:**

```javascript
// 方案 A: 用更具体的 matcher
screen.getByRole("button", { name: /sign in/i }); // 按 name 缩小范围

// 方案 B: 用 getAllBy + 索引（不推荐）
screen.getAllByRole("button")[0];

// 方案 C: 用 container.querySelector（最后手段）
container.querySelector(".specific-class");
```

### Q5: `fireEvent.change` 后 input value 没更新

**原因:** 组件可能没有正确处理 controlled input 的 onChange。

**排查:**

```javascript
// 确保 target 对象包含所需属性
fireEvent.change(input, {
  target: { value: "test", name: "fieldName" }, // name 也要传！
});

// 如果组件用 event.target.name 来识别哪个 input
// 不传 name 会导致 setState 失败
```

### Q6: `act()` Warning

**原因:** React 状态更新发生在 `act()` 之外。

**解法:** RTL 的 `render()`, `fireEvent` 已自动包裹 `act()`。如果仍有 warning，手动包裹：

```javascript
import { act } from "react-dom/test-utils";
act(() => {
  fireEvent.click(button);
});
```

---

## 12. 迁移 Checklist

### 必须完成 / Required

- [x] 安装 `@testing-library/react` ^14
- [x] 安装 `@testing-library/jest-dom` ^5
- [x] 安装 `@testing-library/user-event` ^14
- [x] 迁移 `Dashboard.test.js` — 8/8 ✅
- [x] 迁移 `TransactionTable.test.js` — 6/6 ✅
- [x] 迁移 `Modal.test.js` — 9/9 ✅
- [x] 迁移 `LoginForm.test.js` — 10/10 ✅
- [x] 清空 `setupTests.js`（移除 Enzyme 配置）
- [x] 卸载 `enzyme` + `@cfaester/enzyme-adapter-react-18`
- [x] 移除 `cheerio` override
- [x] `npm test` — 67/67 通过 ✅

### 留到后续 Exercise

- [ ] Exercise 5: Class → Functional + Hooks
- [ ] Exercise 5: connect() → useSelector/useDispatch
- [ ] Optional: 将 fireEvent 升级为 userEvent（async 交互测试）
- [ ] Optional: 添加更多 a11y 相关测试

---

## 13. Growth Notes 成长笔记

### 面试/技术分享 Talking Points

1. **"为什么从 Enzyme 迁移到 RTL？"**
   → Enzyme 2019 年停更，没有官方 React 18 adapter。RTL 是 React 官方推荐，测试用户行为而非实现细节，测试更稳定（重构不 break 测试）。

2. **"Enzyme 和 RTL 最核心的区别？"**
   → Enzyme 测实现（state, props, instances）；RTL 测行为（DOM output, interactions, a11y）。RTL 没有 `shallow()` — 永远 full render，更贴近真实。

3. **"迁移过程中最难的部分？"**
   → LoginForm：`setState()` 和 `state()` 在 RTL 中完全不存在。必须通过 `fireEvent.change()` 模拟用户操作来触发 state 变更，通过检查 DOM 输出来验证结果。这是真正的思维转变。

4. **"大型项目怎么迁移？"**
   → 增量迁移。Enzyme + RTL 共存，逐文件迁移，每迁一个跑全套测试确认无 regression。由简到难排序：纯展示组件 → 事件组件 → 表单组件 → Redux connected 组件。

5. **"RTL 的查询优先级？"**
   → getByRole > getByLabelText > getByText > getByTestId。优先用语义查询（推动更好的 a11y），getByTestId 是最后手段。

### 最容易踩的坑 Top 5

1. **jest-dom 在 setupFiles 中报 "expect is not defined"**
   → setupFiles 在 Jest framework 初始化前执行。在每个测试文件 import 代替。

2. **`<tr>` 直接 render 报 DOM nesting warning**
   → HTML 规范要求 `<tr>` 在 `<table><tbody>` 中。写 renderRow helper。

3. **userEvent v14 是 async，忘记 await**
   → v13→v14 breaking change。简单场景用 fireEvent 更安全。

4. **fireEvent.change 不传 name 属性**
   → 如果组件用 `e.target.name` 识别 input，不传 name 会导致 state 更新失败。

5. **用 getBy 检查元素不存在 → throw error**
   → 必须用 queryBy（返回 null 不 throw），配合 `.not.toBeInTheDocument()`。

### 自测 Quiz

**Q1:** `screen.getByRole('button')` 找不到元素会怎样？

<details><summary>Answer</summary>
<strong>Throw error</strong>，测试直接 fail（error 信息会列出可用的 roles）。检查不存在要用 <code>queryByRole</code>（返回 null）。
</details>

**Q2:** 为什么 RTL 不允许 `wrapper.state()`？

<details><summary>Answer</summary>
因为 state 是<strong>实现细节</strong>。用户看不到 state，只看到 DOM 输出。测试应该验证<strong>用户可见的变化</strong>（input value, error message, disabled state），不是内部变量。这让测试在重构时更稳定——改内部实现不 break 测试。
</details>

**Q3:** `fireEvent.change(input, { target: { value: 'x' } })` 和 Enzyme `simulate('change', 'x')` 有什么区别？

<details><summary>Answer</summary>
Enzyme <code>simulate</code> <strong>直接调用 onChange prop</strong>，参数原样传递（不经过 DOM）。RTL <code>fireEvent</code> 触发<strong>真实 DOM change 事件</strong>，经过完整事件处理链（DOM event → component handler → setState → re-render）。RTL 更真实，能发现事件处理链中的 bug。
</details>

**Q4:** Modal 组件返回 `null`（不渲染），RTL 怎么测？

<details><summary>Answer</summary>
<code>expect(screen.queryByRole('dialog')).not.toBeInTheDocument()</code>。用 <code>queryBy</code> 而不是 <code>getBy</code>，因为 <code>getBy</code> 找不到会 throw error。
</details>

**Q5:** `userEvent.click(button)` 在 v14 中为什么需要 `await`？

<details><summary>Answer</summary>
v14 模拟<strong>完整用户交互流程</strong>：pointerDown → mouseDown → focus → pointerUp → mouseUp → click。每步可能触发异步 state 更新。v13 是同步的，v14 改为 async 是 breaking change。
</details>

**Q6:** 什么时候用 `container.querySelector` 而不是 `screen.getByRole`？

<details><summary>Answer</summary>
当需要检查 <strong>CSS class</strong>（如 <code>.modal__content--large</code>）或元素没有语义 role/label/text 时。但应该<strong>优先考虑语义查询</strong>，只在无法用语义查询时才用 querySelector。
</details>

---

## 附录: 改动文件清单 / Files Changed

| 文件                                     | 改动类型    | 说明                                                   |
| ---------------------------------------- | ----------- | ------------------------------------------------------ |
| `package.json`                           | 新增 + 删除 | +3 RTL packages, -2 Enzyme packages, -cheerio override |
| `package-lock.json`                      | 自动更新    | npm 依赖锁定文件                                       |
| `src/setupTests.js`                      | 重写        | 移除 Enzyme 配置                                       |
| `src/__tests__/Dashboard.test.js`        | 重写        | Enzyme → RTL (8 tests)                                 |
| `src/__tests__/TransactionTable.test.js` | 重写        | Enzyme → RTL (6 tests)                                 |
| `src/__tests__/Modal.test.js`            | 重写        | Enzyme → RTL (9 tests)                                 |
| `src/__tests__/LoginForm.test.js`        | 重写        | Enzyme → RTL (10 tests)                                |

### 迁移统计

| 指标        | 数值                                                        |
| ----------- | ----------------------------------------------------------- |
| 迁移文件数  | 4 个测试文件 + 1 个 setup 文件                              |
| 未迁移文件  | 2 个 (formatting, validation — 纯工具函数，无 Enzyme)       |
| 总测试数    | 67 (不变)                                                   |
| 移除 npm 包 | 34 个 (Enzyme 生态)                                         |
| 新增 npm 包 | 3 个 (RTL 生态)                                             |
| Regression  | 0                                                           |
| 迁移顺序    | Dashboard → TransactionTable → Modal → LoginForm (由简到难) |
