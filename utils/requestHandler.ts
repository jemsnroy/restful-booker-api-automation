import { APIRequestContext, expect } from "@playwright/test";
import { Logger } from "./logger";

export class RequestHandler {
  private _request: APIRequestContext;
  private _defaultURL: string;
  private _logger: Logger;

  //URL, PATH, PARAM, HEADERS, BODY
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

  url(baseURL: string) {
    this._baseURL = baseURL;
    return this;
  }
  path(pathParam: string) {
    this._pathParam = pathParam;
    return this;
  }
  params(queryParams: object) {
    this._queryParams = queryParams;
    return this;
  }
  headers(headers: Record<string, string>) {
    this._headers = headers;
    return this;
  }
  body(payload: object) {
    this._payload = payload;
    return this;
  }

  async GET(statusCode: number) {
    const response = await this._request.get(this.getURL(), {
      //   data: this._payload,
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
  async DELETE(statusCode: number) {
    const response = await this._request.delete(this.getURL(), {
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
    this._logger.responseLogs(resStatusCode);
    expect(response.headers()["content-type"]).toContain("application/json");
    console.log(this._logger.getLogs());
  }

  private getURL() {
    const url = new URL(
      `${this._baseURL || this._defaultURL}${this._pathParam}`,
    );

    for (const [key, value] of Object.entries(this._queryParams)) {
      url.searchParams.append(key, value);
    }
    return url.toString();
  }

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
