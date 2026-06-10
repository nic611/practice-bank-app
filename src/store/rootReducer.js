import { combineReducers } from "redux";

import accountReducer from "./reducers/accountReducer";
import authReducer from "./reducers/authReducer";
import transactionReducer from "./reducers/transactionReducer";

const rootReducer = combineReducers({
  auth: authReducer,
  accounts: accountReducer,
  transactions: transactionReducer,
});

export default rootReducer;
