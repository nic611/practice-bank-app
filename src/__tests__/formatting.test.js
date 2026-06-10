import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatAccountNumber,
  truncateText,
} from "../utils/formatting";

describe("formatting utils", function () {
  describe("formatCurrency", function () {
    it("formats HKD currency by default", function () {
      expect(formatCurrency(1234.56)).toBe("HK$1,234.56");
    });

    it("formats USD currency", function () {
      expect(formatCurrency(1234.56, "USD")).toBe("US$1,234.56");
    });

    it("formats large amounts with commas", function () {
      expect(formatCurrency(1234567.89)).toBe("HK$1,234,567.89");
    });

    it("handles zero", function () {
      expect(formatCurrency(0)).toBe("HK$0.00");
    });

    it("handles NaN input", function () {
      expect(formatCurrency("abc")).toBe("HK$0.00");
    });
  });

  describe("formatDate", function () {
    it("formats date as DD/MM/YYYY", function () {
      expect(formatDate("2026-03-01T09:00:00Z")).toMatch(/01\/03\/2026/);
    });

    it("returns Invalid Date for bad input", function () {
      expect(formatDate("not-a-date")).toBe("Invalid Date");
    });
  });

  describe("formatDateTime", function () {
    it("formats date and time as DD/MM/YYYY HH:mm", function () {
      var result = formatDateTime("2026-03-01T09:30:00Z");
      expect(result).toMatch(/01\/03\/2026/);
      expect(result).toMatch(/\d{2}:\d{2}/);
    });

    it("returns Invalid Date for bad input", function () {
      expect(formatDateTime("bad")).toBe("Invalid Date");
    });
  });

  describe("formatAccountNumber", function () {
    it("masks first 3 digits", function () {
      expect(formatAccountNumber("1234567890")).toBe("XXX-4567890");
    });

    it("returns unchanged for non-10-digit numbers", function () {
      expect(formatAccountNumber("12345")).toBe("12345");
    });
  });

  describe("truncateText", function () {
    it("truncates text longer than max length", function () {
      var long = "a".repeat(60);
      var result = truncateText(long, 50);
      expect(result.length).toBe(50);
      expect(result).toMatch(/\.\.\.$/);
    });

    it("does not truncate short text", function () {
      expect(truncateText("hello", 50)).toBe("hello");
    });

    it("handles null/undefined", function () {
      expect(truncateText(null)).toBeNull();
      expect(truncateText(undefined)).toBeUndefined();
    });
  });
});
