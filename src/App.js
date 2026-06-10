import React, { Component } from "react";
import { connect } from "react-redux";
import { HashRouter as Router, Route, Switch, Redirect } from "react-router-dom";

import AccountDetails from "./components/accounts/AccountDetails";
import LoginForm from "./components/auth/LoginForm";
import Button from "./components/common/Button";
import Dashboard from "./components/dashboard/Dashboard";
import UserProfile from "./components/profile/UserProfile";
import TransactionTable from "./components/transactions/TransactionTable";
import TransferForm from "./components/transfer/TransferForm";
import { logout } from "./store/actions/authActions";

class App extends Component {
  constructor(props) {
    super(props);
    this.handleLogout = this.handleLogout.bind(this);
  }

  handleLogout() {
    this.props.logout();
  }

  renderNav() {
    return (
      <nav className="app__nav">
        <div className="app__nav-brand">Practice Bank</div>
        <div className="app__nav-links">
          <a href="#/dashboard">Dashboard</a>
          <a href="#/accounts">Accounts</a>
          <a href="#/transactions">Transactions</a>
          <a href="#/transfer">Transfer</a>
          <a href="#/profile">Profile</a>
        </div>
        <Button variant="link" onClick={this.handleLogout}>
          Logout
        </Button>
      </nav>
    );
  }

  render() {
    var isAuthenticated = this.props.isAuthenticated;

    return (
      <Router>
        <div className="app">
          {isAuthenticated && this.renderNav()}
          <main className="app__content">
            <Switch>
              <Route exact path="/login" component={LoginForm} />
              <Route exact path="/dashboard" component={Dashboard} />
              <Route exact path="/accounts/:id?" component={AccountDetails} />
              <Route exact path="/transactions" component={TransactionTable} />
              <Route exact path="/transfer" component={TransferForm} />
              <Route exact path="/profile" component={UserProfile} />
              <Redirect from="/" to={isAuthenticated ? "/dashboard" : "/login"} />
            </Switch>
          </main>
        </div>
      </Router>
    );
  }
}

var mapStateToProps = function (state) {
  return {
    isAuthenticated: state.auth.isAuthenticated,
  };
};

var mapDispatchToProps = {
  logout: logout,
};

export default connect(mapStateToProps, mapDispatchToProps)(App);
