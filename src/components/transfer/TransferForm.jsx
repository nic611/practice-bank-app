import PropTypes from "prop-types";
import React, { Component } from "react";
import { connect } from "react-redux";

import { submitTransfer } from "../../store/actions/transactionActions";
import { validateAmount, validateAccountNumber } from "../../utils/validation";
import Button from "../common/Button";
import Input from "../common/Input";
import TransferSummary from "./TransferSummary";

class TransferForm extends Component {
  constructor(props) {
    super(props);
    this.state = {
      step: 1,
      fromAccount: "",
      toAccount: "",
      amount: "",
      description: "",
      errors: {},
    };
    this.handleChange = this.handleChange.bind(this);
    this.handleNext = this.handleNext.bind(this);
    this.handleBack = this.handleBack.bind(this);
    this.handleConfirm = this.handleConfirm.bind(this);
  }

  handleChange(value, name) {
    this.setState({ [name]: value });
  }

  validateStep1() {
    var errors = {};
    var toError = validateAccountNumber(this.state.toAccount);
    var amountError = validateAmount(this.state.amount);
    if (toError) errors.toAccount = toError;
    if (amountError) errors.amount = amountError;
    if (!this.state.fromAccount) errors.fromAccount = "Please select a source account";
    return errors;
  }

  handleNext(e) {
    e.preventDefault();
    var errors = this.validateStep1();
    if (Object.keys(errors).length > 0) {
      this.setState({ errors: errors });
      return;
    }
    this.setState({ step: 2, errors: {} });
  }

  handleBack() {
    this.setState({ step: 1 });
  }

  handleConfirm() {
    this.props.submitTransfer(
      this.state.fromAccount,
      this.state.toAccount,
      parseFloat(this.state.amount),
    );
    this.setState({ step: 3 });
  }

  renderStep1() {
    var _state = this.state;
    var errors = _state.errors;
    var accounts = this.props.accounts;

    return (
      <form onSubmit={this.handleNext} className="transfer-form__step">
        <h2>Step 1: Transfer Details</h2>
        <div className="input-group">
          <label className="input-group__label" htmlFor="fromAccount">
            From Account
          </label>
          <select
            id="fromAccount"
            name="fromAccount"
            className="input-group__field"
            value={_state.fromAccount}
            onChange={function (e) {
              this.handleChange(e.target.value, "fromAccount");
            }.bind(this)}
          >
            <option value="">Select account</option>
            {accounts.map(function (acc) {
              return (
                <option key={acc.id} value={acc.id}>
                  {acc.name} - {acc.currency} {acc.balance}
                </option>
              );
            })}
          </select>
          {errors.fromAccount && <span className="input-group__error">{errors.fromAccount}</span>}
        </div>
        <Input
          label="To Account Number"
          name="toAccount"
          value={_state.toAccount}
          placeholder="Enter 10-digit account number"
          error={errors.toAccount}
          onChange={this.handleChange}
          required
        />
        <Input
          label="Amount (HKD)"
          name="amount"
          type="number"
          value={_state.amount}
          placeholder="0.00"
          error={errors.amount}
          onChange={this.handleChange}
          required
        />
        <Input
          label="Description (optional)"
          name="description"
          value={_state.description}
          placeholder="Payment reference"
          onChange={this.handleChange}
        />
        <Button type="submit">Next</Button>
      </form>
    );
  }

  renderStep2() {
    return (
      <div className="transfer-form__step">
        <h2>Step 2: Confirm Transfer</h2>
        <TransferSummary
          fromAccount={this.state.fromAccount}
          toAccount={this.state.toAccount}
          amount={this.state.amount}
          description={this.state.description}
        />
        <div className="transfer-form__actions">
          <Button variant="secondary" onClick={this.handleBack}>
            Back
          </Button>
          <Button onClick={this.handleConfirm} loading={this.props.transferLoading}>
            Confirm Transfer
          </Button>
        </div>
      </div>
    );
  }

  renderStep3() {
    var status = this.props.transferStatus;
    return (
      <div className="transfer-form__step transfer-form__step--complete">
        <h2>Transfer {status === "completed" ? "Successful" : "Processing"}</h2>
        {status === "completed" && (
          <p className="transfer-form__success">Your transfer has been completed successfully.</p>
        )}
        {status === "failed" && (
          <p className="transfer-form__error">Transfer failed. Please try again.</p>
        )}
        <Button
          onClick={function () {
            this.setState({ step: 1, fromAccount: "", toAccount: "", amount: "", description: "" });
          }.bind(this)}
        >
          New Transfer
        </Button>
      </div>
    );
  }

  render() {
    var step = this.state.step;
    return (
      <div className="transfer-form">
        <div className="transfer-form__progress">
          <span className={"transfer-form__dot" + (step >= 1 ? " transfer-form__dot--active" : "")}>
            1
          </span>
          <span className={"transfer-form__dot" + (step >= 2 ? " transfer-form__dot--active" : "")}>
            2
          </span>
          <span className={"transfer-form__dot" + (step >= 3 ? " transfer-form__dot--active" : "")}>
            3
          </span>
        </div>
        {step === 1 && this.renderStep1()}
        {step === 2 && this.renderStep2()}
        {step === 3 && this.renderStep3()}
      </div>
    );
  }
}

TransferForm.propTypes = {
  accounts: PropTypes.array.isRequired,
  transferLoading: PropTypes.bool,
  transferStatus: PropTypes.string,
  submitTransfer: PropTypes.func.isRequired,
};

var mapStateToProps = function (state) {
  return {
    accounts: state.accounts.accounts,
    transferLoading: state.transactions.loading,
    transferStatus: state.transactions.transferStatus,
  };
};

var mapDispatchToProps = {
  submitTransfer: submitTransfer,
};

export default connect(mapStateToProps, mapDispatchToProps)(TransferForm);
