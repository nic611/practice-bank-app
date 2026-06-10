Feature: Dashboard View
  As a logged-in bank customer
  I want to view my account dashboard
  So that I can see my accounts, balances, and notifications

  Background:
    Given I am logged in as "admin"
    And I have the following accounts:
      | id | name           | balance | currency | type     |
      | 1  | Savings        | 50000   | HKD      | savings  |
      | 2  | Current        | 12500   | HKD      | current  |
      | 3  | USD Account    | 5000    | USD      | savings  |

  Scenario: Show accounts on dashboard load
    When I navigate to the dashboard
    Then I should see 3 account cards
    And I should see "Savings" account with balance "50000 HKD"
    And I should see "Current" account with balance "12500 HKD"
    And I should see "USD Account" account with balance "5000 USD"

  Scenario: Display total balance
    When I navigate to the dashboard
    Then I should see a "Total Balance" card
    And the total balance should be "62500 HKD"

  Scenario: Show welcome greeting with user name
    When I navigate to the dashboard
    Then I should see "Welcome back, Admin"

  Scenario: Show notifications when available
    Given I have 2 unread notifications
    When I navigate to the dashboard
    Then I should see a notification banner
    And the notification banner should show 2 notifications

  Scenario: No notification banner when no notifications
    Given I have 0 unread notifications
    When I navigate to the dashboard
    Then I should not see a notification banner

  Scenario: Loading state while fetching accounts
    Given the accounts are being fetched
    When I navigate to the dashboard
    Then I should see a loading spinner
    And I should see the message "Loading your accounts..."

  Scenario: Quick actions navigation
    When I navigate to the dashboard
    Then I should see quick action buttons
    And I should see a "Transfer" button
    And I should see a "View Transactions" button
    And I should see a "Manage Profile" button

  Scenario: Navigate to transfer from quick actions
    When I navigate to the dashboard
    And I click the "Transfer" quick action button
    Then I should be redirected to the transfer page

  Scenario: Account card click navigation
    When I navigate to the dashboard
    And I click on the "Savings" account card
    Then I should be redirected to the account details page for account "1"
