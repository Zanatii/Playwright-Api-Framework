import { APIRequestContext } from "@playwright/test";
import { expect } from "@playwright/test";
import { APILogger } from "./logger";

export class RequestHandler {
  private request: APIRequestContext;
  private logger: APILogger;
  private baseURL: string = "";
  private defaultURL: string;
  private apiPath: string = "";
  private apiHeaders: Record<string, string> = {};
  private apiQueryParameters: Record<string, any> = {};
  private apiBody: object = {};

  constructor(
    request: APIRequestContext,
    apiBaseURL: string,
    logger: APILogger
  ) {
    this.request = request;
    this.defaultURL = apiBaseURL;
    this.logger = logger;
  }

  url(url: string) {
    this.baseURL = url;
    return this;
  }

  path(path: string) {
    this.apiPath = path;
    return this;
  }

  params(params: Record<string, any>) {
    this.apiQueryParameters = params;
    return this;
  }

  headers(headers: Record<string, string>) {
    this.apiHeaders = headers;
    return this;
  }

  body(body: object) {
    this.apiBody = body;
    return this;
  }

  private getURL() {
    const url = new URL(`${this.baseURL ?? this.defaultURL}${this.apiPath}`);
    for (const [key, value] of Object.entries(this.apiQueryParameters)) {
      url.searchParams.append(key, value);
    }
    return url.toString();
  }

  async getRequest(statusCode: number) {
    const url = this.getURL();
    this.logger.logRequest("GET", url, this.apiHeaders);

    const response = await this.request.get(url, {
      headers: this.apiHeaders,
    });

    const actualResponse = response.status();
    this.logger.logResponse(actualResponse, response.json);

    this.statusCodeValidator(actualResponse, statusCode, this.getRequest);

    const responseJson = await response.json();
    return responseJson;
  }

  async postRequest(statusCode: number) {
    const url = this.getURL();
    this.logger.logRequest("POST", url, this.apiHeaders, this.apiBody);
    const response = await this.request.post(url, {
      headers: this.apiHeaders,
      data: this.apiBody,
    });

    const actualResponse = response.status();
    this.logger.logResponse(actualResponse, response.json);

    this.statusCodeValidator(actualResponse, statusCode, this.postRequest);

    const responseJson = await response.json();
    return responseJson;
  }

  async putRequest(statusCode: number) {
    const url = this.getURL();
    this.logger.logRequest("PUT", url, this.apiHeaders, this.apiBody);

    const response = await this.request.put(url, {
      headers: this.apiHeaders,
      data: this.apiBody,
    });

    const actualResponse = response.status();
    this.logger.logResponse(actualResponse, response.json);

    this.statusCodeValidator(actualResponse, statusCode, this.putRequest);

    const responseJson = await response.json();
    return responseJson;
  }

  async deleteRequest(statusCode: number) {
    const url = this.getURL();
    this.logger.logRequest("DELETE", url, this.apiHeaders);
    const response = await this.request.delete(url, {
      headers: this.apiHeaders,
    });

    const actualResponse = response.status();
    this.logger.logResponse(actualResponse);

    this.statusCodeValidator(actualResponse, statusCode, this.deleteRequest);
  }

  statusCodeValidator(
    actualStatusCode: number,
    expectedStatusCode: number,
    callingMethod: Function
  ) {
    if (actualStatusCode !== expectedStatusCode) {
      const logs = this.logger.getRecenetLogs();
      const error = new Error(
        `Expected status ${expectedStatusCode} but got ${actualStatusCode}\n\nRecent API Activity:\n\n${logs}`
      );
      Error.captureStackTrace(error, callingMethod);
      throw error;
    }
  }
}
