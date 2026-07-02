import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import "@testing-library/jest-dom";
import { UnconnectedLoginForm as LoginForm } from "../components/auth/LoginForm";

// ============================================================
// Enzyme → RTL 迁移对照（LoginForm — 最复杂的迁移案例）：
//
// 1. 组件查找方式:
//   wrapper.find(Input)                    → screen.getByLabelText(/username/i)
//   wrapper.find(Button).filterWhere(...)  → screen.getByRole('button', { name: /sign in/i })
//   wrapper.find('.class').text()          → screen.getByText('xxx')
//
// 2. State 操作 (RTL 完全不允许读/写 state):
//   wrapper.state('username')             → expect(input).toHaveValue('admin')
//   wrapper.setState({ username: 'x' })   → fireEvent.change(input, { target: { value: 'x' } })
//   wrapper.state('errors').username       → screen.getAllByRole('alert')
//
// 3. 事件模拟:
//   input.simulate('change', val, name)   → fireEvent.change(input, { target: { value, name } })
//   input.simulate('blur', val, name)     → fireEvent.blur(input)
//   form.simulate('submit', { preventDefault }) → fireEvent.submit(form)
//
// 4. 关键思维转变：
//   Enzyme: 测试组件内部（state、props、实例方法）
//   RTL:    测试用户可见行为（DOM 输出、事件响应、accessible roles）
// ============================================================

describe("LoginForm", function () {
  var defaultProps = {
    loading: false,
    error: null,
    loginRequest: jest.fn(),
  };

  beforeEach(function () {
    defaultProps.loginRequest.mockClear();
  });

  // Enzyme: wrapper.find('.login-form__title').text()
  // RTL:    screen.getByText() — 直接按文本查找，不需要知道 CSS class
  it("renders login form with title", function () {
    render(<LoginForm {...defaultProps} />);
    expect(screen.getByText("Welcome to Practice Bank")).toBeInTheDocument();
  });

  // Enzyme: wrapper.find(Input).length === 2, .at(0).prop('name')
  // RTL:    getByLabelText() — 通过 label 关联找 input（用户视角：看到 label 找到输入框）
  //         Input 组件有 <label htmlFor={name}> 和 <input id={name}>，RTL 自动关联
  it("renders username and password inputs", function () {
    render(<LoginForm {...defaultProps} />);
    expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  });

  // Enzyme: wrapper.find(Button).filterWhere(b => b.prop('type') === 'submit')
  // RTL:    getByRole('button', { name: /sign in/i })
  //         filterWhere 是 Enzyme 特有的 — RTL 用 accessible name 更自然
  it("renders submit button", function () {
    render(<LoginForm {...defaultProps} />);
    expect(screen.getByRole("button", { name: /sign in/i })).toBeInTheDocument();
  });

  // Enzyme: simulate('change', 'admin', 'username') + wrapper.state('username')
  // RTL:    fireEvent.change(input, { target }) + expect(input).toHaveValue()
  //
  // 重要区别：
  //   Enzyme simulate 直接调用组件的 onChange prop，参数是 (value, name)
  //   RTL fireEvent 触发真实 DOM change 事件，Input.handleChange 解析 e.target
  //   然后调用 LoginForm.handleChange(value, name) → setState
  //   再由 React 重新渲染 → input value 更新
  it("updates state on input change", function () {
    render(<LoginForm {...defaultProps} />);
    var usernameInput = screen.getByLabelText(/username/i);
    fireEvent.change(usernameInput, { target: { value: "admin", name: "username" } });
    expect(usernameInput).toHaveValue("admin");
  });

  // Enzyme: form.simulate('submit') + wrapper.state('errors')
  // RTL:    fireEvent.submit(form) + screen.getAllByRole('alert')
  //         不读 state.errors，而是检查 error messages 是否出现在 DOM 中
  //         Input 组件的 error 使用 role="alert"，所以可以用 getAllByRole
  it("shows validation errors on empty submit", function () {
    var { container } = render(<LoginForm {...defaultProps} />);
    fireEvent.submit(container.querySelector("form"));
    var alerts = screen.getAllByRole("alert");
    expect(alerts.length).toBeGreaterThanOrEqual(2);
  });

  // Enzyme: wrapper.setState({ username, password }) + simulate('submit')
  // RTL:    fireEvent.change × 2 + fireEvent.submit — 完整模拟用户操作流程
  //
  // Enzyme 直接 setState 跳过了用户输入过程（快但不真实）
  // RTL 必须像用户一样输入，更贴近真实场景
  it("calls loginRequest on valid submit", function () {
    var { container } = render(<LoginForm {...defaultProps} />);
    fireEvent.change(screen.getByLabelText(/username/i), {
      target: { value: "admin", name: "username" },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "Password1", name: "password" },
    });
    fireEvent.submit(container.querySelector("form"));
    expect(defaultProps.loginRequest).toHaveBeenCalledWith("admin", "Password1");
  });

  // Enzyme: shallow(<LoginForm error="..." />) + find('.error').text()
  // RTL:    render with error prop → getByText()
  //         authError 的 div 有 role="alert"，也可以用 getByRole('alert')
  it("shows auth error from props", function () {
    render(<LoginForm {...defaultProps} error="Invalid credentials" />);
    expect(screen.getByText("Invalid credentials")).toBeInTheDocument();
  });

  // Enzyme: find(Button).filterWhere().prop('loading') === true
  // RTL:    检查按钮 disabled 状态（Button 组件在 loading 时设置 disabled）
  //
  // Enzyme 检查的是 Button 的 loading prop（实现细节）
  // RTL 检查的是用户可观察的效果：按钮变成 disabled
  it("shows loading state on button", function () {
    render(<LoginForm {...defaultProps} loading={true} />);
    expect(screen.getByRole("button", { name: /sign in/i })).toBeDisabled();
  });

  // Enzyme: wrapper.find('.login-form__hint').text().toContain('admin')
  // RTL:    getByText(/admin/) — hint 文本包含 'admin'（demo 用户名）
  it("shows demo credentials hint", function () {
    render(<LoginForm {...defaultProps} />);
    expect(screen.getByText(/admin/)).toBeInTheDocument();
  });

  // Enzyme: simulate('blur') + wrapper.state('touched').username === true
  // RTL:    fireEvent.blur() + 验证可观察行为
  //
  // Enzyme 版本直接读 state.touched — 这是实现细节测试
  // RTL 版本测试可观察效果：blur 后不应出现 error（因为 error 只在 submit 时设置）
  // touched 的作用：控制 error 何时显示给用户（touched + error 同时存在才显示）
  it("sets touched state on blur", function () {
    render(<LoginForm {...defaultProps} />);
    var usernameInput = screen.getByLabelText(/username/i);
    fireEvent.focus(usernameInput);
    fireEvent.blur(usernameInput);
    // Blur 触发字段级验证（BDD spec: Form validation on blur）
    expect(screen.getByText("Username is required")).toBeInTheDocument();
  });
});
