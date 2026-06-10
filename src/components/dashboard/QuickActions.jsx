import React, { Component } from "react";

import Button from "../common/Button";

class QuickActions extends Component {
  render() {
    return (
      <div className="quick-actions">
        <h2 className="quick-actions__title">Quick Actions</h2>
        <div className="quick-actions__grid">
          <Button
            variant="primary"
            onClick={function () {
              window.location.hash = "#/transfer";
            }}
          >
            Transfer Funds
          </Button>
          <Button
            variant="secondary"
            onClick={function () {
              window.location.hash = "#/accounts";
            }}
          >
            View Accounts
          </Button>
          <Button
            variant="secondary"
            onClick={function () {
              window.location.hash = "#/transactions";
            }}
          >
            Transaction History
          </Button>
          <Button
            variant="link"
            onClick={function () {
              window.location.hash = "#/profile";
            }}
          >
            My Profile
          </Button>
        </div>
      </div>
    );
  }
}

export default QuickActions;
