import { APIRequestContext } from "@playwright/test";
import {expect } from "@playwright/test";

export class RequestHandler {
  private request: APIRequestContext;
  private baseURL: string = "";
  private defaultURL: string;
  private apiPath: string = "";
  private apiHeaders: Record<string, string> = {};
  private apiQueryParameters: Record<string, any> = {};
  private apiBody: object = {};

  constructor(request: APIRequestContext, apiBaseURL: string) {
    this.request = request;
    this.defaultURL = apiBaseURL;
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
    const response = await this.request.get(url, {
      headers: this.apiHeaders
    });

    expect.soft(response.status()).toEqual(statusCode);

    const jsonResponse = response.json();
    return jsonResponse;
  }

  async postRequest(statusCode: number) {
    const url = this.getURL();
    const response = await this.request.post(url, {
      headers: this.apiHeaders,
      data: this.apiBody
    });

    expect.soft(response.status()).toEqual(statusCode);

    const jsonResponse = response.json();
    return jsonResponse;
  }

  async putRequest(statusCode: number) {
    const url = this.getURL();
    const response = await this.request.put(url, {
      headers: this.apiHeaders,
      data: this.apiBody
    });

    expect.soft(response.status()).toEqual(statusCode);

    const jsonResponse = response.json();
    return jsonResponse;
  }

  async deleteRequest(statusCode: number) {
    const url = this.getURL();
    const response = await this.request.delete(url, {
      headers: this.apiHeaders
    });

    expect.soft(response.status()).toEqual(statusCode);
  }
}
