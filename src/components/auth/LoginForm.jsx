import PropTypes from "prop-types";
import React, { Component } from "react";
import { connect } from "react-redux";

import { loginRequest } from "../../store/actions/authActions";
import { validateForm } from "../../utils/validation";
import Button from "../common/Button";
import Input from "../common/Input";

// DEPRECATED: Uses connect() HOC — migrate to useSelector/useDispatch
class LoginForm extends Component {
  constructor(props) {
    super(props);
    this.state = {
      username: "",
      password: "",
      errors: {},
      touched: {},
    };
    this.handleChange = this.handleChange.bind(this);
    this.handleBlur = this.handleBlur.bind(this);
    this.handleSubmit = this.handleSubmit.bind(this);
  }

  handleChange(value, name) {
    this.setState({ [name]: value });
  }

  handleBlur(_value, name) {
    this.setState(function (prev) {
      var result = validateForm({
        username: prev.username,
        password: prev.password,
      });
      return {
        touched: Object.assign({}, prev.touched, { [name]: true }),
        errors: Object.assign({}, prev.errors, { [name]: result.errors[name] }),
      };
    });
  }

  handleSubmit(e) {
    e.preventDefault();
    var result = validateForm({
      username: this.state.username,
      password: this.state.password,
    });

    if (!result.isValid) {
      this.setState({ errors: result.errors, touched: { username: true, password: true } });
      return;
    }

    this.props.loginRequest(this.state.username, this.state.password);
  }

  render() {
    var _this = this;
    var _state = this.state;
    var username = _state.username;
    var password = _state.password;
    var errors = _state.errors;
    var touched = _state.touched;
    var _props = this.props;
    var loading = _props.loading;
    var authError = _props.error;

    return (
      <div className="login-form">
        <h1 className="login-form__title">Welcome to Practice Bank</h1>
        <form onSubmit={_this.handleSubmit} noValidate>
          <Input
            label="Username"
            name="username"
            value={username}
            placeholder="Enter your username"
            error={touched.username ? errors.username : undefined}
            onChange={_this.handleChange}
            onBlur={_this.handleBlur}
            required
          />
          <Input
            label="Password"
            name="password"
            type="password"
            value={password}
            placeholder="Enter your password"
            error={touched.password ? errors.password : undefined}
            onChange={_this.handleChange}
            onBlur={_this.handleBlur}
            required
          />
          {authError && (
            <div className="login-form__error" role="alert">
              {authError}
            </div>
          )}
          <Button type="submit" loading={loading} className="login-form__submit">
            Sign In
          </Button>
        </form>
        <p className="login-form__hint">Demo credentials: admin / Password123</p>
      </div>
    );
  }
}

LoginForm.propTypes = {
  loading: PropTypes.bool.isRequired,
  error: PropTypes.string,
  loginRequest: PropTypes.func.isRequired,
};

var mapStateToProps = function (state) {
  return {
    loading: state.auth.loading,
    error: state.auth.error,
    isAuthenticated: state.auth.isAuthenticated,
  };
};

var mapDispatchToProps = {
  loginRequest: loginRequest,
};

export { LoginForm as UnconnectedLoginForm };
export default connect(mapStateToProps, mapDispatchToProps)(LoginForm);
