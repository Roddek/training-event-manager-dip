const { test, expect } = require('@playwright/test');
const { clearEvents, closeDatabase, seedDashboard } = require('./helpers');

test.afterAll(closeDatabase);

test('shows the backend error state and retry control when dashboard loading fails', async ({ page }) => {
    await seedDashboard([]);
    await page.route('**/1.0/dashboard', (route) => route.abort());
    await page.goto('/');

    await expect(page.locator('.status.error')).toContainText('Failed to fetch');
    await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
});

test('renders an empty chart state when there are no events', async ({ page }) => {
    await seedDashboard(['bar']);
    await clearEvents();
    await page.goto('/');

    await expect(page.locator('.chart-bar')).toContainText('No event data yet');
    await expect(page.locator('.empty-chart')).toContainText('Add an event to see your productivity here.');
});
