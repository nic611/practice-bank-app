import { render, screen } from "@testing-library/react";
import React from "react";
import "@testing-library/jest-dom";
import TransactionRow from "../components/transactions/TransactionRow";

// ============================================================
// Enzyme → RTL 迁移对照：
//   wrapper.find('.class').text().toContain('+')  → screen.getByText(/\+/)
//   wrapper.find('.class').hasClass('x')          → container.querySelector('.x')
//   shallow(<tr>)                                 → render(<table><tbody><tr></tbody></table>)
// ============================================================

describe("TransactionRow", function () {
  var creditTransaction = {
    id: "txn_001",
    date: "2026-03-01T09:23:00Z",
    description: "Salary Deposit",
    amount: 25000,
    type: "credit",
    category: "Income",
    balance: 125486.5,
  };

  var debitTransaction = {
    id: "txn_002",
    date: "2026-02-28T14:15:00Z",
    description: "Restaurant",
    amount: 385.5,
    type: "debit",
    category: "Dining",
    balance: 100486.5,
  };

  // RTL 注意：<tr> 必须放在 <table><tbody> 中，否则 DOM 会报 warning
  function renderRow(transaction) {
    return render(
      <table>
        <tbody>
          <TransactionRow transaction={transaction} />
        </tbody>
      </table>,
    );
  }

  // Enzyme: amountCell.text().toContain('+') + amountCell.hasClass('tx-row__amount--credit')
  // RTL:    getByText(/\+/) + querySelector('.tx-row__amount--credit')
  it("renders credit transaction with plus sign", function () {
    var { container } = renderRow(creditTransaction);
    expect(screen.getByText(/\+/)).toBeInTheDocument();
    expect(container.querySelector(".tx-row__amount--credit")).toBeInTheDocument();
  });

  it("renders debit transaction with minus sign", function () {
    var { container } = renderRow(debitTransaction);
    // 用 querySelector 因为 '-' 可能匹配到其他文本
    var amountCell = container.querySelector(".tx-row__amount--debit");
    expect(amountCell).toBeInTheDocument();
    expect(amountCell.textContent).toContain("-");
  });

  // Enzyme: wrapper.find('.tx-row__desc').text()
  // RTL:    screen.getByText('Salary Deposit')
  it("renders transaction description", function () {
    renderRow(creditTransaction);
    expect(screen.getByText("Salary Deposit")).toBeInTheDocument();
  });

  it("renders transaction category", function () {
    renderRow(creditTransaction);
    expect(screen.getByText("Income")).toBeInTheDocument();
  });

  it("renders formatted date", function () {
    var { container } = renderRow(creditTransaction);
    var dateCell = container.querySelector(".tx-row__date");
    expect(dateCell.textContent).toMatch(/01\/03\/2026/);
  });

  it("renders formatted balance", function () {
    renderRow(creditTransaction);
    expect(screen.getByText(/125,486\.50/)).toBeInTheDocument();
  });
});
