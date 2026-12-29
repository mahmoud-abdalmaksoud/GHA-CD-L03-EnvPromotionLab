import { test, expect } from '@playwright/test';

test.describe('TicketFlow Post-Deployment Smoke E2E', () => {
  test('renders Angular SPA, environment badge, and events from API', async ({ page }) => {
    await page.goto('/');

    const badge = page.getByTestId('env-badge');
    await expect(badge).toBeVisible();

    const expectedEnv = process.env.EXPECTED_ENV_LABEL;
    if (expectedEnv) {
      await expect(badge).toHaveText(expectedEnv);
    }

    const cards = page.getByTestId('event-card');
    await expect(cards).toHaveCount(3);
  });

  test('reports expected release version and healthy readiness endpoint', async ({ request }) => {
    const healthResp = await request.get('/health/ready');
    expect(healthResp.status()).toBe(200);
    const healthBody = await healthResp.json();
    expect(healthBody.status).toBe('Healthy');

    const versionResp = await request.get('/api/version');
    expect(versionResp.status()).toBe(200);
    const versionBody = await versionResp.json();

    const expectedVersion = process.env.EXPECTED_VERSION;
    if (expectedVersion) {
      expect(versionBody.version).toBe(expectedVersion);
    }
  });
});
