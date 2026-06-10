import PropTypes from "prop-types";
import React, { Component } from "react";

import { formatCurrency } from "../../utils/formatting";

class SummaryCard extends Component {
  render() {
    var _props = this.props;
    var title = _props.title;
    var amount = _props.amount;
    var currency = _props.currency;
    var type = _props.type;

    var cardClass = "summary-card summary-card--" + type;

    return (
      <div className={cardClass}>
        <h3 className="summary-card__title">{title}</h3>
        <p className="summary-card__amount">{formatCurrency(amount, currency)}</p>
        <span className="summary-card__type">{type}</span>
      </div>
    );
  }
}

SummaryCard.propTypes = {
  title: PropTypes.string.isRequired,
  amount: PropTypes.number.isRequired,
  currency: PropTypes.string,
  type: PropTypes.string.isRequired,
  accountId: PropTypes.string,
};

SummaryCard.defaultProps = {
  currency: "HKD",
};

export default SummaryCard;
