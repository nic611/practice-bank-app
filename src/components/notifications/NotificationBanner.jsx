import PropTypes from "prop-types";
import React, { Component } from "react";

class NotificationBanner extends Component {
  constructor(props) {
    super(props);
    this.state = {
      dismissed: [],
      isVisible: true,
    };
    this.handleDismiss = this.handleDismiss.bind(this);
    this.handleDismissAll = this.handleDismissAll.bind(this);
  }

  // React 18 safe: componentDidUpdate 替代 componentWillUpdate
  // 注意：componentWillUpdate 里不该调 setState（可能无限循环）
  // componentDidUpdate 里可以安全调 setState（只要有条件判断）
  componentDidUpdate(prevProps) {
    if (this.props.notifications.length !== prevProps.notifications.length) {
      this.setState({ isVisible: true });
    }
  }

  handleDismiss(id) {
    this.setState(function (prev) {
      return { dismissed: prev.dismissed.concat([id]) };
    });
  }

  handleDismissAll() {
    this.setState({ isVisible: false });
  }

  render() {
    if (!this.state.isVisible) {
      return null;
    }

    var dismissed = this.state.dismissed;
    var visible = this.props.notifications.filter(function (n) {
      return dismissed.indexOf(n.id) === -1;
    });

    if (visible.length === 0) {
      return null;
    }

    var self = this;

    return (
      <div className="notification-banner" role="region" aria-label="Notifications">
        <div className="notification-banner__header">
          <span className="notification-banner__count">{visible.length} notification(s)</span>
          <button className="notification-banner__dismiss-all" onClick={this.handleDismissAll}>
            Dismiss All
          </button>
        </div>
        <ul className="notification-banner__list">
          {visible.map(function (notification) {
            var typeClass =
              "notification-banner__item notification-banner__item--" + notification.type;
            return (
              <li key={notification.id} className={typeClass}>
                <span className="notification-banner__message">{notification.message}</span>
                <button
                  className="notification-banner__close"
                  onClick={function () {
                    self.handleDismiss(notification.id);
                  }}
                  aria-label="Dismiss"
                >
                  &times;
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }
}

NotificationBanner.propTypes = {
  notifications: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      message: PropTypes.string.isRequired,
      type: PropTypes.oneOf(["info", "warning", "error", "success"]).isRequired,
    }),
  ).isRequired,
};

export default NotificationBanner;
