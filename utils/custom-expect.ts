import { expect as baseExpect } from "@playwright/test";
import { Logger } from "./logger";

// Module-level reference to the active test's logger, so matchers can append
// request/response history to their failure messages.
let recentLogs: Logger;

// Called by the `api` fixture to bind the current test's logger to this module.
export const getLogger = (logger: Logger) => {
  recentLogs = logger;
};

// Type augmentation so `expect(...).shouldEqual(...)` is recognised by TypeScript.
declare global {
  namespace PlaywrightTest {
    interface Matchers<R, T = unknown> {
      shouldEqual(expected: T): R;
    }
  }
}

// Extended `expect` that keeps all built-in matchers and adds `shouldEqual`,
// a deep-equality check whose failure output includes recent API logs.
export const expect = baseExpect.extend({
  // Playwright passes the value under test first and the matcher argument second.
  async shouldEqual(receivedVal: any, expectedVal: any) {
    const assertionName = "shouldEqual";
    let pass: boolean;
    // Run the built-in assertion and convert its throw into a boolean result,
    // so Playwright can apply `.not` handling and use our custom message.
    try {
      baseExpect(receivedVal).toEqual(expectedVal);
      pass = true;
    } catch (e: any) {
      pass = false;
    }

    // Attach request/response history to make failures self-explanatory.
    let logs = recentLogs.getLogs();

    // Only prefix "not" when the matcher is used with `.not`
    const hint = this.isNot ? "not" : "";

    const message =
      this.utils.matcherHint(assertionName, undefined, undefined, {
        isNot: this.isNot,
      }) +
      "\n\n" +
      `Expected: ${hint} ${this.utils.printExpected(expectedVal)}\n` +
      `Received: ${this.utils.printReceived(receivedVal)}` +
      `\n\n` +
      `Recent Logs: \n${logs}`;

    return {
      message: () => message,
      pass,
    };
  },
});
