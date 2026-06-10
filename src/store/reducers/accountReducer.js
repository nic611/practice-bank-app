import {
  FETCH_ACCOUNTS_REQUEST,
  FETCH_ACCOUNTS_SUCCESS,
  FETCH_ACCOUNTS_FAILURE,
  SET_SELECTED_ACCOUNT,
} from "../actions/accountActions";

const initialState = {
  accounts: [],
  selectedAccount: null,
  loading: false,
  error: null,
};

const accountReducer = (state = initialState, action) => {
  switch (action.type) {
    case FETCH_ACCOUNTS_REQUEST:
      return {
        ...state,
        loading: true,
        error: null,
      };

    case FETCH_ACCOUNTS_SUCCESS:
      return {
        ...state,
        accounts: action.payload,
        loading: false,
        error: null,
      };

    case FETCH_ACCOUNTS_FAILURE:
      return {
        ...state,
        accounts: [],
        loading: false,
        error: action.payload,
      };

    case SET_SELECTED_ACCOUNT:
      return {
        ...state,
        selectedAccount: action.payload,
      };

    default:
      return state;
  }
};

export default accountReducer;
