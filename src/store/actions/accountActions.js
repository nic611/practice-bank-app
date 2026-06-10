import { fetchAccounts as apiFetchAccounts } from "../../utils/api";

// Action Types
export var FETCH_ACCOUNTS_REQUEST = "FETCH_ACCOUNTS_REQUEST";
export var FETCH_ACCOUNTS_SUCCESS = "FETCH_ACCOUNTS_SUCCESS";
export var FETCH_ACCOUNTS_FAILURE = "FETCH_ACCOUNTS_FAILURE";
export var SET_SELECTED_ACCOUNT = "SET_SELECTED_ACCOUNT";

// Action Creators
export var fetchAccountsRequest = function () {
  return { type: FETCH_ACCOUNTS_REQUEST };
};

export var fetchAccountsSuccess = function (accounts) {
  return { type: FETCH_ACCOUNTS_SUCCESS, payload: accounts };
};

export var fetchAccountsFailure = function (error) {
  return { type: FETCH_ACCOUNTS_FAILURE, payload: error };
};

export var setSelectedAccount = function (accountId) {
  return { type: SET_SELECTED_ACCOUNT, payload: accountId };
};

// Thunks
export var fetchAccounts = function () {
  return function (dispatch) {
    dispatch(fetchAccountsRequest());
    return apiFetchAccounts()
      .then(function (accounts) {
        dispatch(fetchAccountsSuccess(accounts));
        return accounts;
      })
      .catch(function (error) {
        dispatch(fetchAccountsFailure(error.message));
      });
  };
};
