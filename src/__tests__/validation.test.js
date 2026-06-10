import {
  validateUsername,
  validatePassword,
  validateAmount,
  validateAccountNumber,
  validateForm,
} from "../utils/validation";

describe("validation utils", function () {
  describe("validateUsername", function () {
    it("returns error for empty username", function () {
      expect(validateUsername("")).toBe("Username is required");
    });

    it("returns error for short username", function () {
      expect(validateUsername("ab")).toBe("Username must be at least 3 characters");
    });

    it("returns error for non-alphanumeric username", function () {
      expect(validateUsername("user@name")).toBe("Username must contain only letters and numbers");
    });

    it("returns null for valid username", function () {
      expect(validateUsername("admin")).toBeNull();
    });
  });

  describe("validatePassword", function () {
    it("returns error for empty password", function () {
      expect(validatePassword("")).toBe("Password is required");
    });

    it("returns error for short password", function () {
      expect(validatePassword("Ab1")).toBe("Password must be at least 8 characters");
    });

    it("returns error for password without uppercase", function () {
      expect(validatePassword("password123")).toBe(
        "Password must contain at least one uppercase letter",
      );
    });

    it("returns error for password without number", function () {
      expect(validatePassword("Passwordabc")).toBe("Password must contain at least one number");
    });

    it("returns null for valid password", function () {
      expect(validatePassword("Password1")).toBeNull();
    });
  });

  describe("validateAmount", function () {
    it("returns error for non-numeric amount", function () {
      expect(validateAmount("abc")).toBe("Amount must be a valid number");
    });

    it("returns error for zero amount", function () {
      expect(validateAmount("0")).toBe("Amount must be greater than zero");
    });

    it("returns error for negative amount", function () {
      expect(validateAmount("-100")).toBe("Amount must be greater than zero");
    });

    it("returns error for amount exceeding limit", function () {
      expect(validateAmount("1000001")).toBe("Amount cannot exceed HK$1,000,000");
    });

    it("returns error for too many decimal places", function () {
      expect(validateAmount("100.123")).toBe("Amount cannot have more than 2 decimal places");
    });

    it("returns null for valid amount", function () {
      expect(validateAmount("1234.56")).toBeNull();
    });
  });

  describe("validateAccountNumber", function () {
    it("returns error for empty account number", function () {
      expect(validateAccountNumber("")).toBe("Account number is required");
    });

    it("returns error for non-10-digit number", function () {
      expect(validateAccountNumber("12345")).toBe("Account number must be exactly 10 digits");
    });

    it("returns null for valid 10-digit number", function () {
      expect(validateAccountNumber("1234567890")).toBeNull();
    });
  });

  describe("validateForm", function () {
    it("returns isValid true for valid form", function () {
      var result = validateForm({ username: "admin", password: "Password1" });
      expect(result.isValid).toBe(true);
      expect(result.errors).toEqual({});
    });

    it("returns errors for invalid form", function () {
      var result = validateForm({ username: "", password: "" });
      expect(result.isValid).toBe(false);
      expect(result.errors.username).toBeDefined();
      expect(result.errors.password).toBeDefined();
    });
  });
});
