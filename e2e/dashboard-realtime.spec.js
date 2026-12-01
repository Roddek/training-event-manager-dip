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

test('refreshes a measurement chart after a mobile measurement is saved', async ({ page }) => {
    const tracks = await seedDashboard(['measurement']);
    await page.goto('/');
    await expect(page.locator('.card h2')).toContainText('Measurements');

    const socketUpdate = await waitForDashboardUpdate();
    await apiRequest(`/track/${tracks.measurement._id}`, {
        method: 'PATCH',
        body: JSON.stringify({
            measurementType: 'weight',
            value: 81.5,
            date: '2026-01-16T00:00:00.000Z',
        }),
    });
    const dashboard = await socketUpdate.update;
    socketUpdate.close();

    expect(dashboard.charts[0].trackedDatas).toContainEqual(
        expect.objectContaining({ type: 'weight', value: 81.5 }),
    );
    await expect(page.locator('.measurement-series-label')).toContainText('weight');
    await expect(page.locator('.measurement-bar')).toHaveCount(1);
});

test('publishes dashboard measurement edits so connected mobile clients can refresh', async ({ page }) => {
    const tracks = await seedDashboard(['muscle']);
    await page.goto('/');
    const bodyWeightInput = page.getByRole('textbox', { name: /Current body weight/ });
    await expect(bodyWeightInput).toBeVisible();

    const socketUpdate = await waitForDashboardUpdate();
    await bodyWeightInput.fill('82');
    await page.getByRole('button', { name: 'Save current body weight' }).click();
    const dashboard = await socketUpdate.update;
    socketUpdate.close();

    expect(dashboard.charts[0].trackedDatas).toContainEqual(
        expect.objectContaining({ type: 'lbm', value: expect.any(Number) }),
    );
    expect(dashboard.charts[0].id).toBe(tracks.muscle._id.toString());
});
