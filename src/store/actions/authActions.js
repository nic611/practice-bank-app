import { login as apiLogin, fetchUserProfile as apiFetchProfile } from "../../utils/api";

// Action Types
export var LOGIN_REQUEST = "LOGIN_REQUEST";
export var LOGIN_SUCCESS = "LOGIN_SUCCESS";
export var LOGIN_FAILURE = "LOGIN_FAILURE";
export var LOGOUT = "LOGOUT";

// Action Creators
export var loginRequestAction = function () {
  return { type: LOGIN_REQUEST };
};

export var loginSuccess = function (user) {
  return { type: LOGIN_SUCCESS, payload: user };
};

export var loginFailure = function (error) {
  return { type: LOGIN_FAILURE, payload: error };
};

export var logout = function () {
  return { type: LOGOUT };
};

// Thunks
export var loginRequest = function (username, password) {
  return function (dispatch) {
    dispatch(loginRequestAction());
    return apiLogin(username, password)
      .then(function (result) {
        dispatch(loginSuccess(result.user));
        return result;
      })
      .catch(function (error) {
        dispatch(loginFailure(error.message));
      });
  };
};

export var fetchUserProfile = function () {
  return function (dispatch) {
    dispatch(loginRequestAction());
    return apiFetchProfile()
      .then(function (user) {
        dispatch(loginSuccess(user));
        return user;
      })
      .catch(function (error) {
        dispatch(loginFailure(error.message));
      });
  };
};
