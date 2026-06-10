import PropTypes from "prop-types";
import React, { Component } from "react";

class Modal extends Component {
  constructor(props) {
    super(props);
    this.handleOverlayClick = this.handleOverlayClick.bind(this);
    this.handleKeyDown = this.handleKeyDown.bind(this);
  }

  componentDidMount() {
    document.addEventListener("keydown", this.handleKeyDown);
  }

  // React 18 safe: componentDidUpdate 替代 componentWillUpdate
  // 对比 prevProps 判断 isOpen 变化，控制页面滚动
  componentDidUpdate(prevProps) {
    if (this.props.isOpen && !prevProps.isOpen) {
      document.body.style.overflow = "hidden";
    }
    if (!this.props.isOpen && prevProps.isOpen) {
      document.body.style.overflow = "";
    }
  }

  componentWillUnmount() {
    document.removeEventListener("keydown", this.handleKeyDown);
    document.body.style.overflow = "";
  }

  handleKeyDown(e) {
    if (e.key === "Escape" && this.props.isOpen) {
      this.props.onClose();
    }
  }

  handleOverlayClick(e) {
    if (e.target === e.currentTarget) {
      this.props.onClose();
    }
  }

  render() {
    const { isOpen, title, children, onClose, size } = this.props;

    if (!isOpen) {
      return null;
    }

    const modalClass = "modal__content modal__content--" + (size || "medium");

    return (
      <div
        className="modal__overlay"
        onClick={this.handleOverlayClick}
        role="dialog"
        aria-modal="true"
      >
        <div className={modalClass}>
          <div className="modal__header">
            <h2 className="modal__title">{title}</h2>
            <button className="modal__close" onClick={onClose} aria-label="Close">
              &times;
            </button>
          </div>
          <div className="modal__body">{children}</div>
        </div>
      </div>
    );
  }
}

Modal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  title: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
  onClose: PropTypes.func.isRequired,
  size: PropTypes.oneOf(["small", "medium", "large"]),
};

Modal.defaultProps = {
  size: "medium",
};

export default Modal;
