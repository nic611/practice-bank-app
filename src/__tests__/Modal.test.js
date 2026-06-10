import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import "@testing-library/jest-dom";
import Modal from "../components/common/Modal";

// ============================================================
// Enzyme → RTL 迁移对照：
//   shallow(<Modal />)                       → render(<Modal />)
//   wrapper.isEmptyRender()                  → queryByRole('dialog') === null
//   wrapper.find('.class').simulate('click') → fireEvent.click(element)
//   mount() + document.addEventListener mock → render() 自带完整生命周期
//   wrapper.find('[role]').prop('aria-modal') → getByRole('dialog') + toHaveAttribute
//
// fireEvent vs userEvent:
//   fireEvent.click() — 同步，直接触发 DOM 事件
//   userEvent.click() — v14 异步，模拟完整用户交互流程
//   本文件用 fireEvent 因为测试场景简单，不需要完整交互模拟
// ============================================================

describe("Modal", function () {
  var defaultProps = {
    isOpen: true,
    title: "Test Modal",
    onClose: jest.fn(),
    children: <p>Modal content</p>,
  };

  beforeEach(function () {
    defaultProps.onClose.mockClear();
  });

  // Enzyme: wrapper.isEmptyRender() === true
  // RTL:    queryByRole 返回 null（queryBy 不会 throw，getBy 会 throw）
  it("renders nothing when isOpen is false", function () {
    render(<Modal {...defaultProps} isOpen={false} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  // Enzyme: wrapper.find('.modal__overlay').length === 1 + .text()
  // RTL:    getByRole('dialog') + getByText()
  it("renders modal when isOpen is true", function () {
    render(<Modal {...defaultProps} />);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Test Modal")).toBeInTheDocument();
  });

  // Enzyme: wrapper.find('.modal__body').text()
  // RTL:    screen.getByText('Modal content')
  it("renders children content", function () {
    render(<Modal {...defaultProps} />);
    expect(screen.getByText("Modal content")).toBeInTheDocument();
  });

  // Enzyme: wrapper.find('.modal__close').simulate('click')
  // RTL:    fireEvent.click(getByRole('button', { name: /close/i }))
  // 注意：RTL 推荐用 accessible name 查找按钮，不是 CSS class
  //       Modal 的 close button 有 aria-label="Close"，所以可以用 { name: /close/i }
  it("calls onClose when close button is clicked", function () {
    render(<Modal {...defaultProps} />);
    var closeButton = screen.getByRole("button", { name: /close/i });
    fireEvent.click(closeButton);
    expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
  });

  // Enzyme: overlay.simulate('click', { target: ..., currentTarget: ... })
  // RTL:    fireEvent.click(overlay)
  // 注意：handleOverlayClick 检查 e.target === e.currentTarget
  //       fireEvent.click 直接在目标元素上触发，target 就是 overlay 本身
  it("calls onClose when overlay is clicked", function () {
    var { container } = render(<Modal {...defaultProps} />);
    var overlay = container.querySelector(".modal__overlay");
    fireEvent.click(overlay);
    expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
  });

  // Enzyme: wrapper.find('.modal__content--large').length === 1
  // RTL:    container.querySelector('.modal__content--large')
  it("applies size class", function () {
    var { container } = render(<Modal {...defaultProps} size="large" />);
    expect(container.querySelector(".modal__content--large")).toBeInTheDocument();
  });

  // Enzyme: wrapper.find('.modal__content--medium').length === 1
  // RTL:    container.querySelector('.modal__content--medium')
  it("applies default medium size", function () {
    var { container } = render(<Modal {...defaultProps} />);
    expect(container.querySelector(".modal__content--medium")).toBeInTheDocument();
  });

  // Enzyme: wrapper.find('[role="dialog"]').prop('aria-modal')
  // RTL:    getByRole('dialog') + toHaveAttribute('aria-modal', 'true')
  it("has aria-modal attribute", function () {
    render(<Modal {...defaultProps} />);
    expect(screen.getByRole("dialog")).toHaveAttribute("aria-modal", "true");
  });

  // Enzyme: mount() + mock document.addEventListener + 手动触发 keydown
  // RTL:    render() 自带完整生命周期（= Enzyme mount），componentDidMount 自动执行
  //         所以 document.addEventListener('keydown', ...) 已经注册
  //         直接 fireEvent.keyDown(document, ...) 触发即可，不需要 mock
  it("calls onClose on Escape key", function () {
    render(<Modal {...defaultProps} />);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(defaultProps.onClose).toHaveBeenCalled();
  });
});
