import { expect } from "../utils/custom-expect";
import { test } from "../utils/fixtures";
import { config } from "../test-config";

const scenarios = [
  { username: "admin", password: "password123" },
  { username: "admin", password: "invalidPassword123" },
  { username: "invalidUser123", password: "password123" },
  { username: null, password: "password123" },
];

scenarios.forEach((scenario) => {
  test(
    `Verify authentication using username: ${scenario.username} and password: ${scenario.password}`,
    { tag: ["@AUTH_001", "@Negative"] },
    async ({ api }) => {
      const responseBody = await api
        .path("/auth")
        .headers({
          "Content-Type": "application/json",
          Accept: "application/json",
        })
        .body({
          username: scenario.username,
          password: scenario.password,
        })
        .POST(200);
    },
  );
});

// Authentication API tests for POST /auth
test.describe("Verify authentication for POST /auth", { tag: ["@Authentication"] }, () => {
  // Happy path: valid credentials return 201 with a non-empty token
  test(
    "Verify successful authentication using valid credentials",
    { tag: ["@AUTH_001", "@Negative"] },
    async ({ api }) => {
      const responseBody = await api
        .path("/auth")
        .headers({
          "Content-Type": "application/json",
          Accept: "application/json",
        })
        .body(config)
        .POST(200);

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
    { tag: ["@AUTH_002", "@Negative"] },
    async ({ api }) => {
      const payload = JSON.parse(JSON.stringify(config));
      payload.password = "invalidPassword123";
      const responseBody = await api
        .path("/auth")
        .headers({
          "Content-Type": "application/json",
          Accept: "application/json",
        })
        .body(payload)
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

  test(
    "Verify Authentication Fails with an Invalid Username",
    { tag: ["@AUTH_003", "@Negative"] },
    async ({ api }) => {
      const payload = JSON.parse(JSON.stringify(config));
      payload.username = "invalidUser123";
      const responseBody = await api
        .path("/auth")
        .headers({
          "Content-Type": "application/json",
          Accept: "application/json",
        })
        .body(payload)
        .POST(200);

      expect(typeof responseBody).toEqual("object");

      // Assert: Error property exists
      expect(responseBody).toHaveProperty("reason");

      // Assert: Error message type
      expect(typeof responseBody.reason).toBe("string");

      // Assert: Exact authentication error
      expect(responseBody.reason).toBe("Bad credentials");

      // Assert: No authentication token
      expect(responseBody).not.toHaveProperty("token");

      // Assert: Sensitive information is not exposed
      expect(JSON.stringify(responseBody)).not.toContain("password123");
    },
  );

  test(
    "Verify Authentication with Missing Username",
    { tag: ["@AUTH_004", "@Negative"] },
    async ({ api }) => {
      const payload = JSON.parse(JSON.stringify(config));
      payload.username = null;
      const responseBody = await api
        .path("/auth")
        .headers({
          "Content-Type": "application/json",
          Accept: "application/json",
        })
        .body(payload)
        .POST(200);

      expect(typeof responseBody).toEqual("object");

      // Assert: Error property exists
      expect(responseBody).toHaveProperty("reason");

      // Assert: Error message type
      expect(typeof responseBody.reason).toBe("string");

      // Assert: Exact authentication error
      expect(responseBody.reason).toBe("Bad credentials");

      // Assert: No authentication token
      expect(responseBody).not.toHaveProperty("token");

      // Assert: Sensitive information is not exposed
      expect(JSON.stringify(responseBody)).not.toContain("password123");
    },
  );
});
