import PropTypes from "prop-types";
import React, { Component } from "react";

class Input extends Component {
  constructor(props) {
    super(props);
    this.handleChange = this.handleChange.bind(this);
    this.handleBlur = this.handleBlur.bind(this);
  }

  handleChange(e) {
    if (this.props.onChange) {
      this.props.onChange(e.target.value, e.target.name);
    }
  }

  handleBlur(e) {
    if (this.props.onBlur) {
      this.props.onBlur(e.target.value, e.target.name);
    }
  }

  render() {
    const { label, name, type, value, placeholder, error, disabled, required } = this.props;
    const classNames = [
      "input-group",
      error ? "input-group--error" : "",
      disabled ? "input-group--disabled" : "",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <div className={classNames}>
        {label && (
          <label className="input-group__label" htmlFor={name}>
            {label}
            {required && <span className="input-group__required">*</span>}
          </label>
        )}
        <input
          id={name}
          name={name}
          type={type || "text"}
          value={value}
          placeholder={placeholder}
          disabled={disabled}
          className="input-group__field"
          onChange={this.handleChange}
          onBlur={this.handleBlur}
          aria-invalid={!!error}
          aria-describedby={error ? name + "-error" : undefined}
        />
        {error && (
          <span id={name + "-error"} className="input-group__error" role="alert">
            {error}
          </span>
        )}
      </div>
    );
  }
}

Input.propTypes = {
  label: PropTypes.string,
  name: PropTypes.string.isRequired,
  type: PropTypes.string,
  value: PropTypes.string,
  placeholder: PropTypes.string,
  error: PropTypes.string,
  disabled: PropTypes.bool,
  required: PropTypes.bool,
  onChange: PropTypes.func,
  onBlur: PropTypes.func,
};

Input.defaultProps = {
  type: "text",
  disabled: false,
  required: false,
};

export default Input;
