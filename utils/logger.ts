export class Logger {
  private _recentLogs: any[] = [];

  requestLogs(
    requestType: string,
    requestURL: string,
    requestHeaders: Record<string, string>,
    requestPayload?: object,
  ) {
    const logs = { requestType, requestURL, requestHeaders, requestPayload };
    this._recentLogs.push({ type: "Request Details", data: logs });
  }
  responseLogs(responseStatusCode: number, responsePayload?: object) {
    const logs = { responseStatusCode, responsePayload };
    this._recentLogs.push({ type: "Response Details", data: logs });
  }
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
