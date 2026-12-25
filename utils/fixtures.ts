import { test as base } from "@playwright/test";
import { RequestHandler } from "./requestHandler";
import { Logger } from "./logger";
import { getLogger } from "./custom-expect";


// Custom fixtures exposed to tests.
export type TestOptions = {
  api: RequestHandler;
};

// Extends Playwright's `test` with an `api` fixture: a fresh RequestHandler
// (and Logger) per test, pre-configured with the Restful Booker base URL.
export const test = base.extend<TestOptions>({
  api: async ({ request }, use) => {
    const logger = new Logger();
    // Share this test's logger with the custom matchers.
    getLogger(logger);
    const requestHandler = new RequestHandler(request, "https://restful-booker.herokuapp.com",logger);
    await use(requestHandler);
  },
});
