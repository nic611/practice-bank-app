/**
 * Mock API utilities with Promise-based responses
 */

/**
 * Simulate network delay
 * @param {number} ms - Delay in milliseconds
 * @returns {Promise} Promise that resolves after delay
 */
function delay(ms) {
  return new Promise(function (resolve) {
    setTimeout(resolve, ms);
  });
}

/**
 * Login user
 * @param {string} username - Username
 * @param {string} password - Password
 * @returns {Promise} Promise resolving to user data and token
 */
function login(username, password) {
  return delay(800).then(function () {
    if (username !== "admin" || password !== "Password123") {
      return Promise.reject(new Error("Invalid username or password"));
    }

    return {
      user: {
        id: "user_001",
        name: "Chan Tai Man",
        username: "admin",
        lastLogin: new Date().toISOString(),
      },
      token: "mock_token_" + Date.now(),
    };
  });
}

/**
 * Fetch user accounts
 * @returns {Promise} Promise resolving to array of accounts
 */
function fetchAccounts() {
  return delay(500).then(function () {
    return [
      {
        id: "acc_001",
        name: "Savings Account",
        type: "savings",
        balance: 125486.5,
        currency: "HKD",
        accountNumber: "1234567890",
      },
      {
        id: "acc_002",
        name: "Current Account",
        type: "current",
        balance: 48923.15,
        currency: "HKD",
        accountNumber: "2345678901",
      },
      {
        id: "acc_003",
        name: "Fixed Deposit",
        type: "fixed_deposit",
        balance: 500000.0,
        currency: "HKD",
        accountNumber: "3456789012",
      },
    ];
  });
}

/**
 * Fetch transactions for an account
 * @param {string} accountId - Account ID
 * @param {number} page - Page number (default: 1)
 * @param {number} pageSize - Items per page (default: 10)
 * @returns {Promise} Promise resolving to paginated transactions
 */
function fetchTransactions(accountId, page, pageSize) {
  page = page || 1;
  pageSize = pageSize || 10;

  return delay(600).then(function () {
    var mockTransactions = [
      {
        id: "txn_001",
        date: "2026-03-01T09:23:00Z",
        description: "Salary Deposit",
        amount: 25000.0,
        type: "credit",
        category: "Income",
        balance: 125486.5,
      },
      {
        id: "txn_002",
        date: "2026-02-28T14:15:00Z",
        description: "Restaurant - Maxim's",
        amount: 385.5,
        type: "debit",
        category: "Dining",
        balance: 100486.5,
      },
      {
        id: "txn_003",
        date: "2026-02-27T18:42:00Z",
        description: "MTR Octopus Top-up",
        amount: 500.0,
        type: "debit",
        category: "Transport",
        balance: 100872.0,
      },
      {
        id: "txn_004",
        date: "2026-02-26T11:30:00Z",
        description: "Wellcome Supermarket",
        amount: 1248.3,
        type: "debit",
        category: "Groceries",
        balance: 101372.0,
      },
      {
        id: "txn_005",
        date: "2026-02-25T20:05:00Z",
        description: "Transfer from Chan Siu Ming",
        amount: 3000.0,
        type: "credit",
        category: "Transfer",
        balance: 102620.3,
      },
      {
        id: "txn_006",
        date: "2026-02-24T16:20:00Z",
        description: "HK Electric Bill Payment",
        amount: 865.0,
        type: "debit",
        category: "Utilities",
        balance: 99620.3,
      },
      {
        id: "txn_007",
        date: "2026-02-23T10:15:00Z",
        description: "ATM Withdrawal - Causeway Bay",
        amount: 2000.0,
        type: "debit",
        category: "Cash",
        balance: 100485.3,
      },
      {
        id: "txn_008",
        date: "2026-02-22T13:45:00Z",
        description: "Broadway Electronics",
        amount: 5980.0,
        type: "debit",
        category: "Shopping",
        balance: 102485.3,
      },
      {
        id: "txn_009",
        date: "2026-02-21T09:00:00Z",
        description: "Standing Order - Rent",
        amount: 18000.0,
        type: "debit",
        category: "Housing",
        balance: 108465.3,
      },
      {
        id: "txn_010",
        date: "2026-02-20T15:30:00Z",
        description: "Online Transfer - Investment",
        amount: 10000.0,
        type: "debit",
        category: "Investment",
        balance: 126465.3,
      },
    ];

    var start = (page - 1) * pageSize;
    var end = start + pageSize;

    return {
      data: mockTransactions.slice(start, end),
      total: 47,
    };
  });
}

/**
 * Submit a transfer between accounts
 * @param {string} from - Source account ID
 * @param {string} to - Destination account number
 * @param {number} amount - Transfer amount
 * @returns {Promise} Promise resolving to transfer confirmation
 */
function submitTransfer(from, to, amount) {
  return delay(1200).then(function () {
    return {
      referenceId: "REF" + Date.now(),
      status: "completed",
      timestamp: new Date().toISOString(),
      from: from,
      to: to,
      amount: amount,
    };
  });
}

/**
 * Fetch user profile
 * @returns {Promise} Promise resolving to user profile
 */
function fetchUserProfile() {
  return delay(400).then(function () {
    return {
      id: "user_001",
      name: "Chan Tai Man",
      username: "admin",
      email: "chan.taiman@example.com",
      phone: "+852 9123 4567",
      address: "Flat 12A, Tower 3, Fortune Estate, Sha Tin, N.T.",
      dateOfBirth: "1985-06-15",
      memberSince: "2018-03-20",
      preferredLanguage: "zh-HK",
      currency: "HKD",
    };
  });
}

/**
 * Fetch user notifications
 * @returns {Promise} Promise resolving to array of notifications
 */
function fetchNotifications() {
  return delay(300).then(function () {
    return [
      {
        id: "notif_001",
        type: "info",
        title: "Monthly Statement Ready",
        message: "Your February statement is now available for download",
        timestamp: "2026-03-01T08:00:00Z",
        read: false,
      },
      {
        id: "notif_002",
        type: "warning",
        title: "Large Transaction Alert",
        message: "A transaction of HK$5,980.00 was made on 22/02/2026",
        timestamp: "2026-02-22T13:50:00Z",
        read: true,
      },
      {
        id: "notif_003",
        type: "success",
        title: "Standing Order Completed",
        message: "Your rent payment of HK$18,000.00 has been processed",
        timestamp: "2026-02-21T09:05:00Z",
        read: true,
      },
    ];
  });
}

export {
  login,
  fetchAccounts,
  fetchTransactions,
  submitTransfer,
  fetchUserProfile,
  fetchNotifications,
};
