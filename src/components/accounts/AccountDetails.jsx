import PropTypes from "prop-types";
import React, { Component } from "react";
import { connect } from "react-redux";

import { setSelectedAccount } from "../../store/actions/accountActions";
import { fetchTransactions } from "../../store/actions/transactionActions";
import { formatCurrency, formatAccountNumber } from "../../utils/formatting";
import LoadingSpinner from "../common/LoadingSpinner";

class AccountDetails extends Component {
  constructor(props) {
    super(props);
    this.state = {
      showFullNumber: false,
    };
    this.toggleAccountNumber = this.toggleAccountNumber.bind(this);
  }

  componentDidMount() {
    var accountId = this.props.match && this.props.match.params ? this.props.match.params.id : null;
    if (accountId) {
      this.props.setSelectedAccount(accountId);
      this.props.fetchTransactions(accountId, 1, 10);
    }
  }

  // React 18 safe: componentDidUpdate 替代 componentWillReceiveProps
  // 关键：必须有 if 条件判断，否则 setState/dispatch 会导致无限循环
  // Key: must have conditional check, or setState/dispatch causes infinite loop
  componentDidUpdate(prevProps) {
    var prevId = prevProps.match && prevProps.match.params ? prevProps.match.params.id : null;
    var currentId = this.props.match && this.props.match.params ? this.props.match.params.id : null;

    if (currentId && currentId !== prevId) {
      this.props.setSelectedAccount(currentId);
      this.props.fetchTransactions(currentId, 1, 10);
    }
  }

  toggleAccountNumber() {
    this.setState(function (prev) {
      return { showFullNumber: !prev.showFullNumber };
    });
  }

  render() {
    var _props = this.props;
    var account = _props.selectedAccount;
    var loading = _props.loading;

    if (loading || !account) {
      return <LoadingSpinner message="Loading account details..." />;
    }

    var displayNumber = this.state.showFullNumber
      ? account.accountNumber
      : formatAccountNumber(account.accountNumber);

    return (
      <div className="account-details">
        <h2 className="account-details__name">{account.name}</h2>
        <div className="account-details__info">
          <div className="account-details__row">
            <span className="account-details__label">Account Number</span>
            <span className="account-details__value">
              {displayNumber}
              <button className="account-details__toggle" onClick={this.toggleAccountNumber}>
                {this.state.showFullNumber ? "Hide" : "Show"}
              </button>
            </span>
          </div>
          <div className="account-details__row">
            <span className="account-details__label">Type</span>
            <span className="account-details__value">{account.type}</span>
          </div>
          <div className="account-details__row">
            <span className="account-details__label">Balance</span>
            <span className="account-details__value account-details__value--balance">
              {formatCurrency(account.balance, account.currency)}
            </span>
          </div>
          <div className="account-details__row">
            <span className="account-details__label">Currency</span>
            <span className="account-details__value">{account.currency}</span>
          </div>
        </div>
      </div>
    );
  }
}

AccountDetails.propTypes = {
  selectedAccount: PropTypes.object,
  loading: PropTypes.bool.isRequired,
  match: PropTypes.object,
  setSelectedAccount: PropTypes.func.isRequired,
  fetchTransactions: PropTypes.func.isRequired,
};

var mapStateToProps = function (state) {
  return {
    selectedAccount: state.accounts.selectedAccount,
    loading: state.accounts.loading,
  };
};

var mapDispatchToProps = {
  setSelectedAccount: setSelectedAccount,
  fetchTransactions: fetchTransactions,
};

export default connect(mapStateToProps, mapDispatchToProps)(AccountDetails);
