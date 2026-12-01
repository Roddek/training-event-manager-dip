const { test, expect } = require('@playwright/test');
const { apiRequest, closeDatabase, seedDashboard } = require('./helpers');

test.afterAll(closeDatabase);

test('keeps an API-added chart after a browser reload without duplicate cards', async ({ page }) => {
    const tracks = await seedDashboard(['bar']);
    await apiRequest('/dashboard/charts', {
        method: 'POST',
        body: JSON.stringify({ trackId: tracks.bar._id.toString() }),
    });
    await page.goto('/');
    await expect(page.locator('.card')).toHaveCount(1);
    await page.reload();
    await expect(page.locator('.card')).toHaveCount(1);
    await expect(page.locator('.card h2')).toContainText('Completed events');
});
