/**
 * Thin wrapper around the OrangeHRM REST API (JSON:API-style envelope:
 * { data, meta, rels }).
 *
 * Works with any APIRequestContext (the Playwright `request` fixture), so
 * the session cookies captured by the setup project's storageState are
 * reused automatically. Verified against OrangeHRM OS 5.9.1:
 *  - GET  /web/index.php/api/v2/pim/employees        -> 200 + envelope
 *  - POST /web/index.php/api/v2/pim/employees        -> 200 (not 201) + created record
 *  - GET  without a session                          -> 401
 *  - invalid query parameter                         -> 422 { error: { status, message, data } }
 */
export class OrangeHrmApiClient {
  /**
   * @param {import('@playwright/test').APIRequestContext} request
   * @param {string} baseURL e.g. https://opensource-demo.orangehrmlive.com
   */
  constructor(request, baseURL) {
    this.request = request;
    this.baseURL = baseURL.replace(/\/$/, '');
  }

  /** Full URL for an API v2 path, e.g. apiPath('/pim/employees'). */
  apiPath(path) {
    const normalized = path.startsWith('/') ? path : `/${path}`;
    return `${this.baseURL}/web/index.php/api/v2${normalized}`;
  }

  /** GET returning { response, body } — body is parsed JSON when possible (null otherwise). */
  async getJson(path, params = {}) {
    const response = await this.request.get(this.apiPath(path), {
      headers: { Accept: 'application/json' },
      params,
    });
    const body = await response.json().catch(() => null);
    return { response, body };
  }

  /** POST returning { response, body } — body is parsed JSON when possible (null otherwise). */
  async postJson(path, data) {
    const response = await this.request.post(this.apiPath(path), {
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      data,
    });
    const body = await response.json().catch(() => null);
    return { response, body };
  }
}