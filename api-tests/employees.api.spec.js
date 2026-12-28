import { test, expect, request as apiRequestFactory } from '@playwright/test';
import { OrangeHrmApiClient } from '../utils/api-client.js';
import { buildApiEmployee } from '../utils/data-factory.js';
import { config } from '../utils/config.js';

/**
 * PIM Employees API coverage (JSON:API-style envelope: { data, meta, rels }).
 * Runs in the `api` project with the storageState session from the setup
 * project; the unauthenticated test uses a fresh context without cookies.
 */
test.describe('PIM Employees API', () => {
  test('@smoke GET /pim/employees returns the envelope with records', async ({ request }) => {
    const api = new OrangeHrmApiClient(request, config.baseURL);
    const { response, body } = await api.getJson('/pim/employees');

    expect(response.ok()).toBeTruthy();
    expect(body).toMatchObject({
      data: expect.any(Array),
      meta: expect.anything(),
      rels: expect.any(Array),
    });
    expect(body.data.length).toBeGreaterThan(0);
    expect(body.data[0]).toMatchObject({
      empNumber: expect.any(Number),
      firstName: expect.any(String),
      lastName: expect.any(String),
    });
  });

  test('GET /pim/employees respects the limit parameter', async ({ request }) => {
    const api = new OrangeHrmApiClient(request, config.baseURL);
    const { response, body } = await api.getJson('/pim/employees', { limit: 5 });

    expect(response.ok()).toBeTruthy();
    expect(body.data).toHaveLength(5);
    expect(body.meta.total).toBeGreaterThan(5);
  });

  test('@smoke POST /pim/employees creates an employee', async ({ request }) => {
    const api = new OrangeHrmApiClient(request, config.baseURL);
    const employee = buildApiEmployee();

    const { response, body } = await api.postJson('/pim/employees', employee);

    /* NOTE: the demo returns 200 (not 201) on create — verified live */
    expect(response.ok()).toBeTruthy();
    expect(body.data).toMatchObject({
      empNumber: expect.any(Number),
      firstName: employee.firstName,
      middleName: employee.middleName,
      lastName: employee.lastName,
    });
  });

  test('GET /pim/employees without a session returns 401', async () => {
    /* NOTE: request.newContext() inherits the project's storageState in
       recent Playwright versions — force an empty state so the context is
       genuinely unauthenticated. Verified live: 401 + { error: { status,
       message: 'Session expired' } } */
    const context = await apiRequestFactory.newContext({
      storageState: { cookies: [], origins: [] },
    });
    try {
      const response = await context.get(
        `${config.baseURL}/web/index.php/api/v2/pim/employees`,
        { headers: { Accept: 'application/json' } }
      );
      expect(response.status()).toBe(401);
      const body = await response.json();
      expect(body.error).toMatchObject({ status: 401, message: 'Session expired' });
    } finally {
      await context.dispose();
    }
  });

  test('invalid query parameter returns the 422 error contract', async ({ request }) => {
    const api = new OrangeHrmApiClient(request, config.baseURL);
    const response = await api.request.get(api.apiPath('/pim/employees'), {
      params: { filters: 'invalid' },
    });

    expect(response.status()).toBe(422);
    const body = await response.json();
    expect(body.error).toMatchObject({
      status: '422',
      message: 'Invalid Parameter',
    });
    expect(body.error.data.invalidParamKeys).toContain('filters');
  });
});