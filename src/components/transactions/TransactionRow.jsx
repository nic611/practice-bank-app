import PropTypes from "prop-types";
import React, { Component } from "react";

import { formatCurrency, formatDate } from "../../utils/formatting";

class TransactionRow extends Component {
  render() {
    var tx = this.props.transaction;
    var amountClass = "tx-row__amount tx-row__amount--" + tx.type;

    return (
      <tr className="tx-row">
        <td className="tx-row__date">{formatDate(tx.date)}</td>
        <td className="tx-row__desc">{tx.description}</td>
        <td className="tx-row__category">{tx.category}</td>
        <td className={amountClass}>
          {tx.type === "credit" ? "+" : "-"}
          {formatCurrency(Math.abs(tx.amount))}
        </td>
        <td className="tx-row__balance">{formatCurrency(tx.balance)}</td>
      </tr>
    );
  }
}

TransactionRow.propTypes = {
  transaction: PropTypes.shape({
    id: PropTypes.string.isRequired,
    date: PropTypes.string.isRequired,
    description: PropTypes.string.isRequired,
    amount: PropTypes.number.isRequired,
    type: PropTypes.oneOf(["credit", "debit"]).isRequired,
    category: PropTypes.string.isRequired,
    balance: PropTypes.number.isRequired,
  }).isRequired,
};

export default TransactionRow;
