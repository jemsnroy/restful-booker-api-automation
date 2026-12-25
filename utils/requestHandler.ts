import { APIRequestContext, expect } from "@playwright/test";
import { Logger } from "./logger";

// Fluent wrapper around Playwright's APIRequestContext.
// Usage: api.path("/auth").headers({...}).body({...}).POST(201)
// Each verb method sends the request, logs it, validates the status code and
// JSON content type, and returns the parsed response body.
export class RequestHandler {
  private _request: APIRequestContext;
  private _defaultURL: string;
  private _logger: Logger;

  // Request building blocks: base URL, path, query params, headers and body
  private _baseURL: string = "";
  private _pathParam: string = "";
  private _queryParams: object = {};
  private _headers: Record<string, string> = {};
  private _payload: object = {};

  constructor(request: APIRequestContext, deafultURL: string, logger: Logger) {
    this._request = request;
    this._defaultURL = deafultURL;
    this._logger = logger;
  }

  // Overrides the default base URL for this request only
  url(baseURL: string) {
    this._baseURL = baseURL;
    return this;
  }
  // Endpoint path appended to the base URL, e.g. "/booking/1"
  path(pathParam: string) {
    this._pathParam = pathParam;
    return this;
  }
  // Query string parameters appended to the URL
  params(queryParams: object) {
    this._queryParams = queryParams;
    return this;
  }
  // Request headers (replaces any previously set headers)
  headers(headers: Record<string, string>) {
    this._headers = headers;
    return this;
  }
  // JSON request body for POST/PUT/DELETE
  body(payload: object) {
    this._payload = payload;
    return this;
  }

  // Sends a GET request and returns the parsed JSON body.
  // GET requests carry no body, so the payload is intentionally not sent.
  async GET(statusCode: number) {
    const response = await this._request.get(this.getURL(), {
      headers: this._headers,
    });

    this._logger.requestLogs("GET", this.getURL(), this._headers);
    const resStatusCode = response.status();
    expect(resStatusCode).toBe(statusCode);
    const responseBody = await response.json();
    this._logger.responseLogs(resStatusCode, responseBody);
    expect(response.headers()["content-type"]).toContain("application/json");
    console.log(this._logger.getLogs());

    return responseBody;
  }

  // Sends a POST request. Uses statusCodeValidator so a status mismatch fails
  // with the full request/response logs in the error message.
  async POST(statusCode: number) {
    const response = await this._request.post(this.getURL(), {
      data: this._payload,
      headers: this._headers,
    });
    this._logger.requestLogs(
      "POST",
      this.getURL(),
      this._headers,
      this._payload,
    );
    const resStatusCode = response.status();
    this.statusCodeValidator(statusCode, resStatusCode, this.POST);
    const responseBody = await response.json();
    this._logger.responseLogs(resStatusCode, responseBody);
    expect(response.headers()["content-type"]).toContain("application/json");

    return responseBody;
  }
  // Sends a PUT request and returns the parsed JSON body
  async PUT(statusCode: number) {
    const response = await this._request.put(this.getURL(), {
      data: this._payload,
      headers: this._headers,
    });
    this._logger.requestLogs(
      "PUT",
      this.getURL(),
      this._headers,
      this._payload,
    );
    const resStatusCode = response.status();
    expect(resStatusCode).toBe(statusCode);
    const responseBody = await response.json();
    this._logger.responseLogs(resStatusCode, responseBody);
    expect(response.headers()["content-type"]).toContain("application/json");
    console.log(this._logger.getLogs());

    return responseBody;
  }
  // Sends a DELETE request; nothing is returned as only the status is verified
  async DELETE(statusCode: number) {
    const response = await this._request.delete(this.getURL(), {
      data: this._payload,
      headers: this._headers,
    });
    this._logger.requestLogs(
      "DELETE",
      this.getURL(),
      this._headers,
      this._payload,
    );
    const resStatusCode = response.status();
    expect(resStatusCode).toBe(statusCode);
    this._logger.responseLogs(resStatusCode);
    expect(response.headers()["content-type"]).toContain("application/json");
    console.log(this._logger.getLogs());
  }

  // Builds the full URL: per-request base URL (or the default) + path + query params
  private getURL() {
    const url = new URL(
      `${this._baseURL || this._defaultURL}${this._pathParam}`,
    );

    for (const [key, value] of Object.entries(this._queryParams)) {
      url.searchParams.append(key, value);
    }
    return url.toString();
  }

  // Throws a descriptive error (with logs) when the status code is unexpected.
  // `callingMethod` trims the stack trace so it points at the test, not this helper.
  private statusCodeValidator(
    expectedStatusCode: number,
    actualStatusCode: number,
    callingMethod: Function,
  ) {
    const logs = this._logger.getLogs();
    if (actualStatusCode !== expectedStatusCode) {
      const error = new Error(
        `API Assertion Failed:\nExpected status: ${expectedStatusCode}\nActual status: ${actualStatusCode}\n\n${logs}`,
      );
      Error.captureStackTrace(error, callingMethod);
      throw error;
    } else {
      console.log(logs);
    }
  }
}
