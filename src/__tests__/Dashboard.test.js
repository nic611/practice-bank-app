// RTL 核心：render() 渲染组件，screen 查询 DOM
import { render, screen } from "@testing-library/react";
import React from "react";
import "@testing-library/jest-dom";
import LoadingSpinner from "../components/common/LoadingSpinner";
import QuickActions from "../components/dashboard/QuickActions";
import SummaryCard from "../components/dashboard/SummaryCard";

// ============================================================
// Enzyme → RTL 迁移对照：
//   shallow(<Comp />)              → render(<Comp />)
//   wrapper.find('.class').text()  → screen.getByText('xxx')
//   wrapper.find('.class').length  → screen.queryByText / container.querySelector
//   wrapper.find('[role="x"]')     → screen.getByRole('x')
// ============================================================

describe("SummaryCard", function () {
  // Enzyme: wrapper.find('.summary-card__title').text()
  // RTL:    screen.getByText('Savings Account')
  it("renders card with title and formatted amount", function () {
    render(<SummaryCard title="Savings Account" amount={125486.5} currency="HKD" type="savings" />);
    expect(screen.getByText("Savings Account")).toBeInTheDocument();
    expect(screen.getByText(/125,486\.50/)).toBeInTheDocument();
  });

  // Enzyme: wrapper.find('.summary-card--total').length === 1
  // RTL:    container.querySelector('.summary-card--total')
  it("applies type class", function () {
    var { container } = render(<SummaryCard title="Total" amount={1000} type="total" />);
    expect(container.querySelector(".summary-card--total")).toBeInTheDocument();
  });
});

describe("QuickActions", function () {
  // Enzyme: wrapper.find('.quick-actions__title').text()
  // RTL:    screen.getByText('Quick Actions')
  it("renders quick action buttons", function () {
    render(<QuickActions />);
    expect(screen.getByText("Quick Actions")).toBeInTheDocument();
  });

  // Enzyme: wrapper.find('Button').length === 4
  // RTL:    screen.getAllByRole('button').length === 4
  it("renders 4 action buttons", function () {
    render(<QuickActions />);
    var buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(4);
  });
});

describe("LoadingSpinner", function () {
  // Enzyme: wrapper.find('.spinner__message').text()
  // RTL:    screen.getByText('Loading...')
  it("renders spinner with message", function () {
    render(<LoadingSpinner message="Please wait..." />);
    expect(screen.getByText("Please wait...")).toBeInTheDocument();
  });

  // Enzyme: wrapper.find('.spinner--medium').length === 1
  // RTL:    container.querySelector('.spinner--medium')
  it("renders with default medium size", function () {
    var { container } = render(<LoadingSpinner />);
    expect(container.querySelector(".spinner--medium")).toBeInTheDocument();
  });

  it("renders with large size", function () {
    var { container } = render(<LoadingSpinner size="large" />);
    expect(container.querySelector(".spinner--large")).toBeInTheDocument();
  });

  // Enzyme: wrapper.find('[role="status"]').length === 1
  // RTL:    screen.getByRole('status') — RTL 原生支持 ARIA role 查询
  it("has role status for accessibility", function () {
    render(<LoadingSpinner />);
    expect(screen.getByRole("status")).toBeInTheDocument();
  });
});
