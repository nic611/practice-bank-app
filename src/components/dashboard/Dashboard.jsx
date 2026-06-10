import PropTypes from "prop-types";
import React, { Component } from "react";
import { connect } from "react-redux";

import { fetchAccounts } from "../../store/actions/accountActions";
import { fetchNotifications } from "../../store/actions/transactionActions";
import LoadingSpinner from "../common/LoadingSpinner";
import NotificationBanner from "../notifications/NotificationBanner";
import QuickActions from "./QuickActions";
import SummaryCard from "./SummaryCard";

class Dashboard extends Component {
  // React 18 safe: componentDidMount 替代 componentWillMount
  // componentDidMount 在 DOM 挂载后调用，保证只执行一次
  // componentWillMount 在 Concurrent Mode 下可能被调用多次（已废弃）
  componentDidMount() {
    this.props.fetchAccounts();
    this.props.fetchNotifications();
  }

  render() {
    var _props = this.props;
    var accounts = _props.accounts;
    var loading = _props.loading;
    var user = _props.user;
    var notifications = _props.notifications;

    if (loading) {
      return <LoadingSpinner message="Loading your accounts..." />;
    }

    var totalBalance = accounts.reduce(function (sum, acc) {
      return sum + acc.balance;
    }, 0);

    return (
      <div className="dashboard">
        <h1 className="dashboard__greeting">Welcome back, {user ? user.name : "User"}</h1>

        {notifications && notifications.length > 0 && (
          <NotificationBanner notifications={notifications} />
        )}

        <div className="dashboard__summary">
          <SummaryCard title="Total Balance" amount={totalBalance} currency="HKD" type="total" />
          {accounts.map(function (account) {
            return (
              <SummaryCard
                key={account.id}
                title={account.name}
                amount={account.balance}
                currency={account.currency}
                type={account.type}
                accountId={account.id}
              />
            );
          })}
        </div>

        <QuickActions />
      </div>
    );
  }
}

Dashboard.propTypes = {
  accounts: PropTypes.array.isRequired,
  loading: PropTypes.bool.isRequired,
  user: PropTypes.object,
  notifications: PropTypes.array,
  fetchAccounts: PropTypes.func.isRequired,
  fetchNotifications: PropTypes.func.isRequired,
};

var mapStateToProps = function (state) {
  return {
    accounts: state.accounts.accounts,
    loading: state.accounts.loading,
    user: state.auth.user,
    notifications: state.transactions.notifications,
  };
};

var mapDispatchToProps = {
  fetchAccounts: fetchAccounts,
  fetchNotifications: fetchNotifications,
};

export default connect(mapStateToProps, mapDispatchToProps)(Dashboard);
