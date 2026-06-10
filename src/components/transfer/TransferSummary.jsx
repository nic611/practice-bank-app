import PropTypes from "prop-types";
import React, { Component } from "react";

import { formatCurrency } from "../../utils/formatting";

class TransferSummary extends Component {
  render() {
    var _props = this.props;

    return (
      <div className="transfer-summary">
        <div className="transfer-summary__row">
          <span className="transfer-summary__label">From</span>
          <span className="transfer-summary__value">{_props.fromAccount}</span>
        </div>
        <div className="transfer-summary__row">
          <span className="transfer-summary__label">To</span>
          <span className="transfer-summary__value">{_props.toAccount}</span>
        </div>
        <div className="transfer-summary__row">
          <span className="transfer-summary__label">Amount</span>
          <span className="transfer-summary__value transfer-summary__value--amount">
            {formatCurrency(parseFloat(_props.amount) || 0)}
          </span>
        </div>
        {_props.description && (
          <div className="transfer-summary__row">
            <span className="transfer-summary__label">Description</span>
            <span className="transfer-summary__value">{_props.description}</span>
          </div>
        )}
      </div>
    );
  }
}

TransferSummary.propTypes = {
  fromAccount: PropTypes.string.isRequired,
  toAccount: PropTypes.string.isRequired,
  amount: PropTypes.string.isRequired,
  description: PropTypes.string,
};

export default TransferSummary;
