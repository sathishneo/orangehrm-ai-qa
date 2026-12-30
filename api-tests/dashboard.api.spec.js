import { test, expect } from '@playwright/test';
import { OrangeHrmApiClient } from '../utils/api-client.js';
import { config } from '../utils/config.js';

/**
 * Dashboard API coverage — the endpoints the OrangeHRM dashboard widgets
 * consume. Contract shapes verified live against OrangeHRM OS 5.9.1.
 */
test.describe('Dashboard API', () => {
  test('@smoke action summary returns pending-action groups', async ({ request }) => {
    const api = new OrangeHrmApiClient(request, config.baseURL);
    const { response, body } = await api.getJson('/dashboard/employees/action-summary');

    expect(response.ok()).toBeTruthy();
    expect(Array.isArray(body.data)).toBeTruthy();
    for (const item of body.data) {
      expect(item).toMatchObject({
        id: expect.any(Number),
        group: expect.any(String),
        pendingActionCount: expect.any(Number),
      });
    }
  });

  test('@sanity shortcuts expose leave/time feature flags', async ({ request }) => {
    const api = new OrangeHrmApiClient(request, config.baseURL);
    const { response, body } = await api.getJson('/dashboard/shortcuts');

    expect(response.ok()).toBeTruthy();
    expect(body.data).toMatchObject({
      'leave.assign_leave': expect.any(Boolean),
      'leave.leave_list': expect.any(Boolean),
      'leave.apply_leave': expect.any(Boolean),
      'leave.my_leave': expect.any(Boolean),
      'time.employee_timesheet': expect.any(Boolean),
      'time.my_timesheet': expect.any(Boolean),
    });
  });

  test('@sanity employees-on-leave accepts a date parameter', async ({ request }) => {
    const api = new OrangeHrmApiClient(request, config.baseURL);
    const today = new Date().toISOString().slice(0, 10);

    const { response, body } = await api.getJson('/dashboard/employees/leaves', {
      date: today,
    });

    expect(response.ok()).toBeTruthy();
    expect(body).toHaveProperty('data');
  });
});