import {
  FETCH_TRANSACTIONS_REQUEST,
  FETCH_TRANSACTIONS_SUCCESS,
  FETCH_TRANSACTIONS_FAILURE,
  SET_FILTER,
  SET_SORT,
  SET_PAGE,
  TRANSFER_REQUEST,
  TRANSFER_SUCCESS,
  TRANSFER_FAILURE,
  FETCH_NOTIFICATIONS_SUCCESS,
} from "../actions/transactionActions";

var initialState = {
  transactions: [],
  notifications: [],
  filter: null,
  sort: { field: "date", direction: "desc" },
  pagination: {
    page: 1,
    pageSize: 10,
    total: 0,
  },
  transferStatus: null,
  loading: false,
  error: null,
};

var transactionReducer = function (state, action) {
  if (state === undefined) state = initialState;

  switch (action.type) {
    case FETCH_TRANSACTIONS_REQUEST:
      return Object.assign({}, state, { loading: true, error: null });

    case FETCH_TRANSACTIONS_SUCCESS:
      return Object.assign({}, state, {
        transactions: action.payload.transactions,
        pagination: Object.assign({}, state.pagination, { total: action.payload.total }),
        loading: false,
        error: null,
      });

    case FETCH_TRANSACTIONS_FAILURE:
      return Object.assign({}, state, { transactions: [], loading: false, error: action.payload });

    case SET_FILTER:
      return Object.assign({}, state, {
        filter: action.payload,
        pagination: Object.assign({}, state.pagination, { page: 1 }),
      });

    case SET_SORT:
      return Object.assign({}, state, { sort: action.payload });

    case SET_PAGE:
      return Object.assign({}, state, {
        pagination: Object.assign({}, state.pagination, { page: action.payload }),
      });

    case TRANSFER_REQUEST:
      return Object.assign({}, state, { transferStatus: "pending", loading: true, error: null });

    case TRANSFER_SUCCESS:
      return Object.assign({}, state, { transferStatus: "completed", loading: false, error: null });

    case TRANSFER_FAILURE:
      return Object.assign({}, state, {
        transferStatus: "failed",
        loading: false,
        error: action.payload,
      });

    case FETCH_NOTIFICATIONS_SUCCESS:
      return Object.assign({}, state, { notifications: action.payload });

    default:
      return state;
  }
};

export default transactionReducer;
