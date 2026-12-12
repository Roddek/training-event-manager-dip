const { test, expect } = require('@playwright/test');
const { closeDatabase, seedDashboard } = require('./helpers');

test.afterAll(closeDatabase);

test('loads persisted charts in persisted order with real event values', async ({ page }) => {
    await seedDashboard(['pie', 'bar']);
    await page.goto('/');

    await expect(page.getByRole('heading', { name: 'Fitness dashboard' })).toBeVisible();
    await expect(page.locator('.connection-status')).toContainText('app');
    await expect(page.locator('.connection-status')).toContainText('database');
    await expect(page.locator('.card')).toHaveCount(2);
    await expect(page.locator('.card').nth(0).locator('h2')).toContainText('Event distribution');
    await expect(page.locator('.card').nth(1).locator('h2')).toContainText('Completed events');
    await expect(page.locator('.legend')).toContainText('Run: 2 (67%)');
    await expect(page.locator('.legend')).toContainText('Swim: 1 (33%)');
    await expect(page.locator('.bar-category').filter({ hasText: 'Run' }).locator('b')).toHaveText('2');
    await expect(page.locator('.bar-category').filter({ hasText: 'Swim' }).locator('b')).toHaveText('1');
});

test('shows the empty state when no charts are selected', async ({ page }) => {
    await seedDashboard([]);
    await page.goto('/');

    await expect(page.getByText('No charts have been selected on the mobile application.')).toBeVisible();
    await expect(page.locator('.card')).toHaveCount(0);
});
