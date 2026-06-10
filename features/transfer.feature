Feature: Fund Transfer
  As a bank customer
  I want to transfer funds between accounts
  So that I can manage my money

  Background:
    Given I am logged in as "admin"
    And I have the following accounts:
      | id | name    | balance | currency |
      | 1  | Savings | 50000   | HKD      |
      | 2  | Current | 12500   | HKD      |

  Scenario: Successful transfer flow (multi-step)
    When I navigate to the transfer page
    And I am on step 1 of the transfer form
    And I select "Savings" as the from account
    And I enter "9876543210" as the to account number
    And I enter "1000" as the transfer amount
    And I enter "Payment for services" as the description
    And I click the "Next" button
    Then I should be on step 2 of the transfer form
    And I should see "Step 2: Confirm Transfer"
    And I should see transfer summary with from account "Savings"
    And I should see transfer summary with to account "9876543210"
    And I should see transfer summary with amount "1000"
    And I should see transfer summary with description "Payment for services"
    When I click the "Confirm Transfer" button
    Then I should be on step 3 of the transfer form
    And I should see "Transfer Successful"
    And I should see "Your transfer has been completed successfully"

  Scenario: Validation error - empty from account
    When I navigate to the transfer page
    And I am on step 1 of the transfer form
    And I leave the from account unselected
    And I enter "9876543210" as the to account number
    And I enter "1000" as the transfer amount
    And I click the "Next" button
    Then I should see a validation error "Please select a source account"
    And I should remain on step 1

  Scenario: Validation error - invalid to account number
    When I navigate to the transfer page
    And I select "Savings" as the from account
    And I enter "123" as the to account number
    And I enter "1000" as the transfer amount
    And I click the "Next" button
    Then I should see a validation error for to account
    And I should remain on step 1

  Scenario: Validation error - invalid amount
    When I navigate to the transfer page
    And I select "Savings" as the from account
    And I enter "9876543210" as the to account number
    And I enter "-500" as the transfer amount
    And I click the "Next" button
    Then I should see a validation error for amount
    And I should remain on step 1

  Scenario: Validation error - amount is zero
    When I navigate to the transfer page
    And I select "Savings" as the from account
    And I enter "9876543210" as the to account number
    And I enter "0" as the transfer amount
    And I click the "Next" button
    Then I should see a validation error for amount
    And I should remain on step 1

  Scenario: Back navigation from confirmation step
    When I navigate to the transfer page
    And I complete step 1 with valid transfer details
    And I am on step 2 of the transfer form
    And I click the "Back" button
    Then I should be on step 1 of the transfer form
    And the form should retain my previous inputs

  Scenario: Transfer failure
    Given the transfer API will fail
    When I navigate to the transfer page
    And I complete step 1 with valid transfer details
    And I am on step 2 of the transfer form
    And I click the "Confirm Transfer" button
    Then I should be on step 3 of the transfer form
    And I should see "Transfer Processing"
    And I should see "Transfer failed. Please try again."

  Scenario: Loading state during transfer submission
    When I navigate to the transfer page
    And I complete step 1 with valid transfer details
    And I am on step 2 of the transfer form
    And I click the "Confirm Transfer" button
    Then the "Confirm Transfer" button should show loading state
    And the "Confirm Transfer" button should be disabled

  Scenario: Progress indicator updates through steps
    When I navigate to the transfer page
    Then step 1 indicator should be active
    And step 2 indicator should be inactive
    And step 3 indicator should be inactive
    When I complete step 1 with valid transfer details
    Then step 1 indicator should be active
    And step 2 indicator should be active
    And step 3 indicator should be inactive
    When I click the "Confirm Transfer" button
    Then step 1 indicator should be active
    And step 2 indicator should be active
    And step 3 indicator should be active

  Scenario: Start new transfer after completion
    Given I have completed a transfer successfully
    And I am on step 3 of the transfer form
    When I click the "New Transfer" button
    Then I should be on step 1 of the transfer form
    And all form fields should be empty
