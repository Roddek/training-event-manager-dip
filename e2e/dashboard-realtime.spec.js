const { test, expect } = require('@playwright/test');
const {
    apiRequest,
    closeDatabase,
    seedDashboard,
    waitForDashboardUpdate,
} = require('./helpers');

test.afterAll(closeDatabase);

test('adds and removes a chart through the real API without reloading', async ({ page }) => {
    const tracks = await seedDashboard(['bar', 'pie'], ['bar', 'pie', 'fat']);
    await page.goto('/');
    await expect(page.locator('.card')).toHaveCount(2);

    const socketUpdate = await waitForDashboardUpdate();
    await apiRequest('/dashboard/charts', {
        method: 'POST',
        body: JSON.stringify({ trackId: tracks.fat._id.toString() }),
    });
    const addedDashboard = await socketUpdate.update;
    socketUpdate.close();
    expect(addedDashboard.charts.map((chart) => chart.id)).toContain(tracks.fat._id.toString());
    await expect(page.locator('.card')).toHaveCount(3);

    await apiRequest(`/dashboard/charts/${tracks.bar._id}`, { method: 'DELETE' });
    await expect(page.locator('.card')).toHaveCount(2);
    await expect(page.locator('.card h2').first()).toContainText('Event distribution');
});

test('updates chart order through the real API and Socket.IO event', async ({ page }) => {
    const tracks = await seedDashboard(['bar', 'pie']);
    await page.goto('/');
    await expect(page.locator('.card')).toHaveCount(2);

    await apiRequest('/dashboard/charts', {
        method: 'PATCH',
        body: JSON.stringify({
            trackIds: [tracks.pie._id.toString(), tracks.bar._id.toString()],
        }),
    });

    await expect(page.locator('.card').nth(0).locator('h2')).toContainText('Event distribution');
    await expect(page.locator('.card').nth(1).locator('h2')).toContainText('Completed events');
});
