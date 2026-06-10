Feature: User Login
  As a bank customer
  I want to log in to my account
  So that I can access my banking services

  Background:
    Given I am on the login page

  Scenario: Successful login with valid credentials
    When I enter "admin" as username
    And I enter "password123" as password
    And I click the "Sign In" button
    Then I should be redirected to the dashboard
    And I should see a welcome message

  Scenario: Failed login with wrong password
    When I enter "admin" as username
    And I enter "wrongpassword" as password
    And I click the "Sign In" button
    Then I should see an error message "Invalid username or password"
    And I should remain on the login page

  Scenario: Failed login with empty username
    When I enter "" as username
    And I enter "password123" as password
    And I click the "Sign In" button
    Then I should see a validation error "Username is required"
    And the form should not be submitted

  Scenario: Failed login with empty password
    When I enter "admin" as username
    And I enter "" as password
    And I click the "Sign In" button
    Then I should see a validation error "Password is required"
    And the form should not be submitted

  Scenario: Failed login with both fields empty
    When I enter "" as username
    And I enter "" as password
    And I click the "Sign In" button
    Then I should see a validation error "Username is required"
    And I should see a validation error "Password is required"
    And the form should not be submitted

  Scenario: Form validation on blur
    When I focus on the username field
    And I leave the username field empty
    And I blur the username field
    Then I should see a validation error "Username is required"

  Scenario: Loading state during authentication
    When I enter "admin" as username
    And I enter "password123" as password
    And I click the "Sign In" button
    Then the "Sign In" button should show loading state
    And the "Sign In" button should be disabled
