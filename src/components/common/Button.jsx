import PropTypes from "prop-types";
import React, { Component } from "react";

class Button extends Component {
  constructor(props) {
    super(props);
    this.handleClick = this.handleClick.bind(this);
  }

  handleClick(e) {
    if (this.props.disabled || this.props.loading) {
      e.preventDefault();
      return;
    }
    if (this.props.onClick) {
      this.props.onClick(e);
    }
  }

  render() {
    const { children, variant, disabled, loading, type, className } = this.props;
    const classNames = [
      "btn",
      "btn--" + (variant || "primary"),
      disabled ? "btn--disabled" : "",
      loading ? "btn--loading" : "",
      className || "",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <button
        type={type || "button"}
        className={classNames}
        disabled={disabled || loading}
        onClick={this.handleClick}
      >
        {loading ? <span className="btn__spinner" /> : null}
        {children}
      </button>
    );
  }
}

Button.propTypes = {
  children: PropTypes.node.isRequired,
  onClick: PropTypes.func,
  variant: PropTypes.oneOf(["primary", "secondary", "danger", "link"]),
  disabled: PropTypes.bool,
  loading: PropTypes.bool,
  type: PropTypes.oneOf(["button", "submit", "reset"]),
  className: PropTypes.string,
};

Button.defaultProps = {
  variant: "primary",
  disabled: false,
  loading: false,
  type: "button",
};

export default Button;
