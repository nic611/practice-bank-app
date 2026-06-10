import PropTypes from "prop-types";
import React, { Component } from "react";

class LoadingSpinner extends Component {
  render() {
    const { size, message } = this.props;
    const spinnerClass = "spinner spinner--" + (size || "medium");

    return (
      <div className="spinner-container" role="status">
        <div className={spinnerClass} />
        {message && <p className="spinner__message">{message}</p>}
        <span className="sr-only">Loading...</span>
      </div>
    );
  }
}

LoadingSpinner.propTypes = {
  size: PropTypes.oneOf(["small", "medium", "large"]),
  message: PropTypes.string,
};

LoadingSpinner.defaultProps = {
  size: "medium",
};

export default LoadingSpinner;
