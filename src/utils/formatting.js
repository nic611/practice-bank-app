/**
 * Formatting utilities for display
 */

/**
 * Format currency amount
 * @param {number} amount - Amount to format
 * @param {string} currency - Currency code (default: 'HKD')
 * @returns {string} Formatted currency string
 */
function formatCurrency(amount, currency) {
  currency = currency || "HKD";

  var prefix = currency === "HKD" ? "HK$" : currency === "USD" ? "US$" : currency + " ";
  var numAmount = parseFloat(amount);

  if (isNaN(numAmount)) {
    return prefix + "0.00";
  }

  var parts = numAmount.toFixed(2).split(".");
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  return prefix + parts.join(".");
}

/**
 * Format date to DD/MM/YYYY
 * @param {string|Date} dateString - Date to format
 * @returns {string} Formatted date string
 */
function formatDate(dateString) {
  var date = new Date(dateString);

  if (isNaN(date.getTime())) {
    return "Invalid Date";
  }

  var day = ("0" + date.getDate()).slice(-2);
  var month = ("0" + (date.getMonth() + 1)).slice(-2);
  var year = date.getFullYear();

  return day + "/" + month + "/" + year;
}

/**
 * Format date and time to DD/MM/YYYY HH:mm
 * @param {string|Date} dateString - Date to format
 * @returns {string} Formatted date-time string
 */
function formatDateTime(dateString) {
  var date = new Date(dateString);

  if (isNaN(date.getTime())) {
    return "Invalid Date";
  }

  var day = ("0" + date.getDate()).slice(-2);
  var month = ("0" + (date.getMonth() + 1)).slice(-2);
  var year = date.getFullYear();
  var hours = ("0" + date.getHours()).slice(-2);
  var minutes = ("0" + date.getMinutes()).slice(-2);

  return day + "/" + month + "/" + year + " " + hours + ":" + minutes;
}

/**
 * Format account number with masking (XXX-XXXXXXX)
 * @param {string} num - Account number
 * @returns {string} Masked account number
 */
function formatAccountNumber(num) {
  var numStr = num.toString();

  if (numStr.length !== 10) {
    return numStr;
  }

  return "XXX-" + numStr.substring(3);
}

/**
 * Truncate text with ellipsis
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length (default: 50)
 * @returns {string} Truncated text
 */
function truncateText(text, maxLength) {
  maxLength = maxLength || 50;

  if (!text || text.length <= maxLength) {
    return text;
  }

  return text.substring(0, maxLength - 3) + "...";
}

export { formatCurrency, formatDate, formatDateTime, formatAccountNumber, truncateText };
