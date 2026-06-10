/**
 * Validation utilities for form inputs
 */

/**
 * Validate username
 * @param {string} value - Username to validate
 * @returns {string|null} Error message or null if valid
 */
function validateUsername(value) {
  if (!value || value.trim().length === 0) {
    return "Username is required";
  }
  if (value.length < 3) {
    return "Username must be at least 3 characters";
  }
  if (!/^[a-zA-Z0-9]+$/.test(value)) {
    return "Username must contain only letters and numbers";
  }
  return null;
}

/**
 * Validate password
 * @param {string} value - Password to validate
 * @returns {string|null} Error message or null if valid
 */
function validatePassword(value) {
  if (!value || value.trim().length === 0) {
    return "Password is required";
  }
  if (value.length < 8) {
    return "Password must be at least 8 characters";
  }
  if (!/[A-Z]/.test(value)) {
    return "Password must contain at least one uppercase letter";
  }
  if (!/[0-9]/.test(value)) {
    return "Password must contain at least one number";
  }
  return null;
}

/**
 * Validate amount for transactions
 * @param {string|number} value - Amount to validate
 * @returns {string|null} Error message or null if valid
 */
function validateAmount(value) {
  var numValue = parseFloat(value);

  if (isNaN(numValue)) {
    return "Amount must be a valid number";
  }
  if (numValue <= 0) {
    return "Amount must be greater than zero";
  }
  if (numValue > 1000000) {
    return "Amount cannot exceed HK$1,000,000";
  }
  var decimalPart = value.toString().split(".")[1];
  if (decimalPart && decimalPart.length > 2) {
    return "Amount cannot have more than 2 decimal places";
  }
  return null;
}

/**
 * Validate account number
 * @param {string} value - Account number to validate
 * @returns {string|null} Error message or null if valid
 */
function validateAccountNumber(value) {
  if (!value || value.trim().length === 0) {
    return "Account number is required";
  }
  if (!/^[0-9]{10}$/.test(value)) {
    return "Account number must be exactly 10 digits";
  }
  return null;
}

/**
 * Validate multiple form fields
 * @param {Object} fields - Object containing field values (e.g., {username, password})
 * @returns {Object} - { isValid: boolean, errors: Object }
 */
function validateForm(fields) {
  var errors = {};
  var usernameError = validateUsername(fields.username);
  var passwordError = validatePassword(fields.password);

  if (usernameError) {
    errors.username = usernameError;
  }
  if (passwordError) {
    errors.password = passwordError;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors: errors,
  };
}

export { validateUsername, validatePassword, validateAmount, validateAccountNumber, validateForm };
