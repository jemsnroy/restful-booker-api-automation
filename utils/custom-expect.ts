import { expect as baseExpect } from "@playwright/test";
import { Logger } from "./logger";

let recentLogs: Logger;

export const getLogger = (logger: Logger) => {
  recentLogs = logger;
};

declare global {
  namespace PlaywrightTest {
    interface Matchers<R, T = unknown> {
      shouldEqual(expected: T): R;
    }
  }
}

export const expect = baseExpect.extend({
  async shouldEqual(expectedVal: any, actualVal: any) {
    const assertionName = "shouldEqual";
    let pass: boolean;
    try {
      baseExpect(actualVal).toEqual(expectedVal);
      pass = true;
    } catch (e: any) {
      pass = false;
    }

    let logs = recentLogs.getLogs();

    const hint = this.isNot ? "not" : "";

    const message =
      this.utils.matcherHint(assertionName, undefined, undefined, {
        isNot: this.isNot,
      }) +
      "\n\n" +
      `Locator: ${hint}\n` +
      `Expected: not ${this.utils.printExpected(expectedVal)}\n` +
      `Received: ${this.utils.printReceived(actualVal)}` +
      `\n\n` +
      `Recent Logs: \n${logs}`;

    return {
      message: () => message,
      pass,
    };
  },
});
