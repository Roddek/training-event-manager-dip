const { test, expect } = require('@playwright/test');
const { closeDatabase, seedDashboard } = require('./helpers');

test.afterAll(closeDatabase);

test('renders prediction charts, units, controls, and measurement tooltips', async ({ page }) => {
    await seedDashboard(['muscle', 'fat']);
    await page.goto('/');

    const muscle = page.locator('.chart-muscle');
    const fat = page.locator('.chart-fat');
    await expect(muscle).toContainText('Initial LBM 60.0 kg');
    await expect(muscle).toContainText('Start:');
    await expect(muscle).toContainText('Last:');
    await expect(fat).toContainText('Initial fat mass 20.0 kg');
    await expect(fat).toContainText('Start:');
    await expect(fat).toContainText('Last:');
    await expect(muscle.locator('.range-selector button', { hasText: '6 months' })).toBeVisible();
    await expect(muscle.locator('.range-selector button.active')).toHaveText('1 year');
    await expect(muscle.locator('svg')).toHaveAttribute('role', 'img');
    await expect(muscle.locator('.measurement-dot')).toHaveCount(1);

    const chartBox = await muscle.locator('svg').boundingBox();
    await muscle.locator('svg').dispatchEvent('mousemove', {
        bubbles: true,
        clientX: chartBox.x + 20,
        clientY: chartBox.y + 200,
    });
    await expect(muscle.locator('.line-tooltip')).toContainText('kg');
    await expect(muscle.locator('.line-tooltip strong')).toContainText('Jan 2026');
});
