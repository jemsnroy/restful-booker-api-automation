import { expect } from "../utils/custom-expect";
import { test } from "../utils/fixtures";

// Authentication API tests for POST /auth
test.describe("Verify authentication", { tag: ["@Authentication"] }, () => {
  // Happy path: valid credentials return 201 with a non-empty token
  test(
    "Verify successful authentication using valid credentials",
    { tag: ["@AUTH_001"] },
    async ({ api }) => {
      const responseBody = await api
        .path("/auth")
        .headers({
          "Content-Type": "application/json",
          Accept: "application/json",
        })
        .body({
          username: "admin",
          password: "password123",
        })
        .POST(201);

      expect(responseBody).toBeTruthy();
      expect(responseBody).toHaveProperty("token");

      // Assert: Validate token
      const token = responseBody.token;

      expect(typeof token).toBe("string");
      expect(token).not.toBe("");

      // Assert: Validate token formatting
      expect(token.trim()).toBe(token);

      // Assert: Verify absence of authentication errors
      expect(responseBody).not.toHaveProperty("reason");
    },
  );

  // Negative path: Restful Booker returns 200 (not 401) with a "reason" on bad credentials
  test(
    "Verify authentication fails with an invalid password",
    { tag: ["@AUTH_002"] },
    async ({ api }) => {
      const responseBody = await api
        .path("/auth")
        .headers({
          "Content-Type": "application/json",
          Accept: "application/json",
        })
        .body({
          username: "admin",
          password: "invalidPassword123",
        })
        .POST(200);

      expect(responseBody).toBeTruthy();
      // Assert: Response structure
      expect(typeof responseBody).toBe("object");

      // Assert: Authentication error
      expect(responseBody).toHaveProperty("reason");
      expect(responseBody.reason).shouldEqual("Bad credentials");

      // Assert: No authentication token generated
      expect(responseBody).not.toHaveProperty("token");
      // Assert: Sensitive information not exposed
      expect(responseBody).not.toHaveProperty("password");
      expect(JSON.stringify(responseBody)).not.toContain("invalidPassword123");
    },
  );
});
