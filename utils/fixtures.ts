import { test as base } from "@playwright/test";
import { RequestHandler } from "./requestHandler";
import { Logger } from "./logger";
import { getLogger } from "./custom-expect";


export type TestOPtions = {
  api: RequestHandler;
};

export const test = base.extend<TestOPtions>({
  api: async ({ request }, use) => {
    const logger = new Logger();
    getLogger(logger);
    const requestHandler = new RequestHandler(request, "https://restful-booker.herokuapp.com",logger);
    await use(requestHandler);
  },
});
