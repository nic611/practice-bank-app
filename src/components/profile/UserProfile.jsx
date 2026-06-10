import PropTypes from "prop-types";
import React, { Component } from "react";
import { connect } from "react-redux";

import { fetchUserProfile } from "../../store/actions/authActions";
import { formatDateTime } from "../../utils/formatting";
import LoadingSpinner from "../common/LoadingSpinner";

class UserProfile extends Component {
  // React 18 safe: componentDidMount 替代 componentWillMount
  componentDidMount() {
    this.props.fetchUserProfile();
  }

  render() {
    var _props = this.props;
    var user = _props.user;
    var loading = _props.loading;

    if (loading || !user) {
      return <LoadingSpinner message="Loading profile..." />;
    }

    return (
      <div className="user-profile">
        <h2 className="user-profile__title">My Profile</h2>
        <div className="user-profile__info">
          <div className="user-profile__row">
            <span className="user-profile__label">Name</span>
            <span className="user-profile__value">{user.name}</span>
          </div>
          <div className="user-profile__row">
            <span className="user-profile__label">Username</span>
            <span className="user-profile__value">{user.username}</span>
          </div>
          <div className="user-profile__row">
            <span className="user-profile__label">Email</span>
            <span className="user-profile__value">{user.email || "Not set"}</span>
          </div>
          <div className="user-profile__row">
            <span className="user-profile__label">Phone</span>
            <span className="user-profile__value">{user.phone || "Not set"}</span>
          </div>
          <div className="user-profile__row">
            <span className="user-profile__label">Last Login</span>
            <span className="user-profile__value">
              {user.lastLogin ? formatDateTime(user.lastLogin) : "N/A"}
            </span>
          </div>
        </div>
      </div>
    );
  }
}

UserProfile.propTypes = {
  user: PropTypes.object,
  loading: PropTypes.bool.isRequired,
  fetchUserProfile: PropTypes.func.isRequired,
};

var mapStateToProps = function (state) {
  return {
    user: state.auth.user,
    loading: state.auth.loading,
  };
};

var mapDispatchToProps = {
  fetchUserProfile: fetchUserProfile,
};

export default connect(mapStateToProps, mapDispatchToProps)(UserProfile);
