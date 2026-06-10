import {
  fetchTransactions as apiFetchTransactions,
  submitTransfer as apiSubmitTransfer,
  fetchNotifications as apiFetchNotifications,
} from "../../utils/api";

// Action Types
export var FETCH_TRANSACTIONS_REQUEST = "FETCH_TRANSACTIONS_REQUEST";
export var FETCH_TRANSACTIONS_SUCCESS = "FETCH_TRANSACTIONS_SUCCESS";
export var FETCH_TRANSACTIONS_FAILURE = "FETCH_TRANSACTIONS_FAILURE";
export var SET_FILTER = "SET_FILTER";
export var SET_SORT = "SET_SORT";
export var SET_PAGE = "SET_PAGE";
export var TRANSFER_REQUEST = "TRANSFER_REQUEST";
export var TRANSFER_SUCCESS = "TRANSFER_SUCCESS";
export var TRANSFER_FAILURE = "TRANSFER_FAILURE";
export var FETCH_NOTIFICATIONS_SUCCESS = "FETCH_NOTIFICATIONS_SUCCESS";

// Action Creators
export var setFilter = function (filter) {
  return { type: SET_FILTER, payload: filter };
};

export var setSort = function (field, direction) {
  return { type: SET_SORT, payload: { field: field, direction: direction } };
};

export var setPage = function (page) {
  return { type: SET_PAGE, payload: page };
};

// Thunks
export var fetchTransactions = function (accountId, page, pageSize) {
  return function (dispatch) {
    dispatch({ type: FETCH_TRANSACTIONS_REQUEST });
    return apiFetchTransactions(accountId, page, pageSize)
      .then(function (result) {
        dispatch({
          type: FETCH_TRANSACTIONS_SUCCESS,
          payload: { transactions: result.data, total: result.total },
        });
        return result;
      })
      .catch(function (error) {
        dispatch({ type: FETCH_TRANSACTIONS_FAILURE, payload: error.message });
      });
  };
};

export var submitTransfer = function (from, to, amount) {
  return function (dispatch) {
    dispatch({ type: TRANSFER_REQUEST });
    return apiSubmitTransfer(from, to, amount)
      .then(function (result) {
        dispatch({ type: TRANSFER_SUCCESS, payload: result });
        return result;
      })
      .catch(function (error) {
        dispatch({ type: TRANSFER_FAILURE, payload: error.message });
      });
  };
};

export var fetchNotifications = function () {
  return function (dispatch) {
    return apiFetchNotifications().then(function (notifications) {
      dispatch({ type: FETCH_NOTIFICATIONS_SUCCESS, payload: notifications });
      return notifications;
    });
  };
};
