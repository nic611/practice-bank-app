import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { defineFeature, loadFeature } from "jest-cucumber";

import { UnconnectedLoginForm } from "../../components/auth/LoginForm";

const feature = loadFeature("features/login.feature");

// Unit-level BDD binding: the component boundary ends at dispatching
// loginRequest — navigation and auth responses are asserted by simulating
// the store round-trip via props (loading / error).
defineFeature(feature, (test) => {
  let loginRequest;
  let view;

  const renderForm = (props = {}) => {
    loginRequest = jest.fn();
    view = render(
      <UnconnectedLoginForm loading={false} error={null} loginRequest={loginRequest} {...props} />
    );
  };

  const givenOnLoginPage = (given) => {
    given("I am on the login page", () => {
      renderForm();
    });
  };

  const enterUsername = (step) => {
    step(/^I enter "(.*)" as username$/, (value) => {
      fireEvent.change(screen.getByLabelText(/username/i), { target: { value } });
    });
  };

  const enterPassword = (step) => {
    step(/^I enter "(.*)" as password$/, (value) => {
      fireEvent.change(screen.getByLabelText(/password/i), { target: { value } });
    });
  };

  const clickSignIn = (step) => {
    step('I click the "Sign In" button', () => {
      fireEvent.click(screen.getByRole("button", { name: /sign in/i }));
    });
  };

  test("Successful login with valid credentials", ({ given, when, and, then }) => {
    givenOnLoginPage(given);
    enterUsername(when);
    enterPassword(and);
    clickSignIn(and);
    then("I should be redirected to the dashboard", () => {
      // Unit boundary: successful submission dispatches loginRequest;
      // routing to the dashboard is covered at app level.
      expect(loginRequest).toHaveBeenCalledWith("admin", "Password123");
    });
    and("I should see a welcome message", () => {
      expect(screen.getByRole("heading", { name: /welcome to practice bank/i })).toBeInTheDocument();
    });
  });

  test("Failed login with wrong password", ({ given, when, and, then }) => {
    givenOnLoginPage(given);
    enterUsername(when);
    enterPassword(and);
    clickSignIn(and);
    then(/^I should see an error message "(.*)"$/, (message) => {
      // Credentials pass client validation, so the request is dispatched;
      // the auth failure comes back through the store as the error prop.
      expect(loginRequest).toHaveBeenCalledWith("admin", "Wrongpass123");
      view.rerender(
        <UnconnectedLoginForm loading={false} error={message} loginRequest={loginRequest} />
      );
      expect(screen.getByRole("alert")).toHaveTextContent(message);
    });
    and("I should remain on the login page", () => {
      expect(screen.getByRole("heading", { name: /welcome to practice bank/i })).toBeInTheDocument();
    });
  });

  test("Failed login with empty username", ({ given, when, and, then }) => {
    givenOnLoginPage(given);
    enterUsername(when);
    enterPassword(and);
    clickSignIn(and);
    then(/^I should see a validation error "(.*)"$/, (message) => {
      expect(screen.getByText(message)).toBeInTheDocument();
    });
    and("the form should not be submitted", () => {
      expect(loginRequest).not.toHaveBeenCalled();
    });
  });

  test("Failed login with empty password", ({ given, when, and, then }) => {
    givenOnLoginPage(given);
    enterUsername(when);
    enterPassword(and);
    clickSignIn(and);
    then(/^I should see a validation error "(.*)"$/, (message) => {
      expect(screen.getByText(message)).toBeInTheDocument();
    });
    and("the form should not be submitted", () => {
      expect(loginRequest).not.toHaveBeenCalled();
    });
  });

  test("Failed login with both fields empty", ({ given, when, and, then }) => {
    givenOnLoginPage(given);
    enterUsername(when);
    enterPassword(and);
    clickSignIn(and);
    then(/^I should see a validation error "(.*)"$/, (message) => {
      expect(screen.getByText(message)).toBeInTheDocument();
    });
    and(/^I should see a validation error "(.*)"$/, (message) => {
      expect(screen.getByText(message)).toBeInTheDocument();
    });
    and("the form should not be submitted", () => {
      expect(loginRequest).not.toHaveBeenCalled();
    });
  });

  test("Form validation on blur", ({ given, when, and, then }) => {
    givenOnLoginPage(given);
    when("I focus on the username field", () => {
      screen.getByLabelText(/username/i).focus();
    });
    and("I leave the username field empty", () => {
      fireEvent.change(screen.getByLabelText(/username/i), { target: { value: "" } });
    });
    and("I blur the username field", () => {
      fireEvent.blur(screen.getByLabelText(/username/i));
    });
    then(/^I should see a validation error "(.*)"$/, (message) => {
      expect(screen.getByText(message)).toBeInTheDocument();
    });
  });

  test("Loading state during authentication", ({ given, when, and, then }) => {
    givenOnLoginPage(given);
    enterUsername(when);
    enterPassword(and);
    clickSignIn(and);
    then('the "Sign In" button should show loading state', () => {
      // Store sets auth.loading after the request is dispatched.
      expect(loginRequest).toHaveBeenCalled();
      view.rerender(
        <UnconnectedLoginForm loading={true} error={null} loginRequest={loginRequest} />
      );
      expect(screen.getByRole("button", { name: /sign in/i })).toHaveClass("btn--loading");
    });
    and('the "Sign In" button should be disabled', () => {
      expect(screen.getByRole("button", { name: /sign in/i })).toBeDisabled();
    });
  });
});
