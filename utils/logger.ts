// Collects request/response details for a single test so they can be printed
// or attached to assertion failures.
export class Logger {
  private _recentLogs: any[] = [];

  // Records the details of an outgoing request.
  requestLogs(
    requestType: string,
    requestURL: string,
    requestHeaders: Record<string, string>,
    requestPayload?: object,
  ) {
    const logs = { requestType, requestURL, requestHeaders, requestPayload };
    this._recentLogs.push({ type: "Request Details", data: logs });
  }
  // Records the status code and (optional) body of a received response.
  responseLogs(responseStatusCode: number, responsePayload?: object) {
    const logs = { responseStatusCode, responsePayload };
    this._recentLogs.push({ type: "Response Details", data: logs });
  }
  // Returns all recorded entries as a single formatted, human-readable string.
  getLogs() {
    const logs = this._recentLogs
      .map((log) => {
        return `========${log.type}========\n
        ${JSON.stringify(log.data,null,4)}`;
      })
      .join("\n\n");
    return logs;
  }
}
