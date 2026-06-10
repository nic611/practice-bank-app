import PropTypes from "prop-types";
import React, { Component } from "react";
import { connect } from "react-redux";

import {
  fetchTransactions,
  setFilter,
  setSort,
  setPage,
} from "../../store/actions/transactionActions";
import LoadingSpinner from "../common/LoadingSpinner";
import TransactionRow from "./TransactionRow";

class TransactionTable extends Component {
  constructor(props) {
    super(props);
    this.handleFilterChange = this.handleFilterChange.bind(this);
    this.handleSort = this.handleSort.bind(this);
    this.handlePageChange = this.handlePageChange.bind(this);
  }

  componentDidMount() {
    var accountId = this.props.accountId || "acc-001";
    this.props.fetchTransactions(accountId, 1, 10);
  }

  handleFilterChange(e) {
    this.props.setFilter(e.target.value);
  }

  handleSort(field) {
    var currentSort = this.props.sort;
    var direction = currentSort.field === field && currentSort.direction === "asc" ? "desc" : "asc";
    this.props.setSort(field, direction);
  }

  handlePageChange(page) {
    var accountId = this.props.accountId || "acc-001";
    this.props.fetchTransactions(accountId, page, this.props.pagination.pageSize);
    this.props.setPage(page);
  }

  renderSortIcon(field) {
    var sort = this.props.sort;
    if (sort.field !== field) return null;
    return sort.direction === "asc" ? " \u25B2" : " \u25BC";
  }

  renderPagination() {
    var pagination = this.props.pagination;
    var totalPages = Math.ceil(pagination.total / pagination.pageSize);
    var pages = [];
    var self = this;

    for (var i = 1; i <= totalPages; i++) {
      (function (page) {
        pages.push(
          <button
            key={page}
            className={
              "pagination__btn" + (page === pagination.page ? " pagination__btn--active" : "")
            }
            onClick={function () {
              self.handlePageChange(page);
            }}
          >
            {page}
          </button>,
        );
      })(i);
    }

    return <div className="pagination">{pages}</div>;
  }

  render() {
    var _props = this.props;
    var transactions = _props.transactions;
    var loading = _props.loading;
    var filter = _props.filter;
    var self = this;

    if (loading) {
      return <LoadingSpinner message="Loading transactions..." />;
    }

    var filtered = filter
      ? transactions.filter(function (tx) {
          return tx.type === filter;
        })
      : transactions;

    return (
      <div className="transaction-table">
        <div className="transaction-table__controls">
          <h2>Transaction History</h2>
          <select
            className="transaction-table__filter"
            value={filter || ""}
            onChange={this.handleFilterChange}
          >
            <option value="">All</option>
            <option value="credit">Credits</option>
            <option value="debit">Debits</option>
          </select>
        </div>

        <table className="transaction-table__table">
          <thead>
            <tr>
              <th
                onClick={function () {
                  self.handleSort("date");
                }}
              >
                Date{self.renderSortIcon("date")}
              </th>
              <th>Description</th>
              <th>Category</th>
              <th
                onClick={function () {
                  self.handleSort("amount");
                }}
              >
                Amount{self.renderSortIcon("amount")}
              </th>
              <th>Balance</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan="5" className="transaction-table__empty">
                  No transactions found
                </td>
              </tr>
            ) : (
              filtered.map(function (tx) {
                return <TransactionRow key={tx.id} transaction={tx} />;
              })
            )}
          </tbody>
        </table>

        {this.renderPagination()}
      </div>
    );
  }
}

TransactionTable.propTypes = {
  transactions: PropTypes.array.isRequired,
  loading: PropTypes.bool.isRequired,
  filter: PropTypes.string,
  sort: PropTypes.object.isRequired,
  pagination: PropTypes.object.isRequired,
  accountId: PropTypes.string,
  fetchTransactions: PropTypes.func.isRequired,
  setFilter: PropTypes.func.isRequired,
  setSort: PropTypes.func.isRequired,
  setPage: PropTypes.func.isRequired,
};

var mapStateToProps = function (state) {
  return {
    transactions: state.transactions.transactions,
    loading: state.transactions.loading,
    filter: state.transactions.filter,
    sort: state.transactions.sort,
    pagination: state.transactions.pagination,
  };
};

var mapDispatchToProps = {
  fetchTransactions: fetchTransactions,
  setFilter: setFilter,
  setSort: setSort,
  setPage: setPage,
};

export default connect(mapStateToProps, mapDispatchToProps)(TransactionTable);
