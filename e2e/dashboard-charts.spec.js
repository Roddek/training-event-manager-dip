const { test, expect } = require('@playwright/test');
const { closeDatabase, seedDashboard, waitForDashboardUpdate } = require('./helpers');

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
    await expect(muscle.getByRole('button', { name: 'Remove last body weight' })).toBeVisible();
    await expect(muscle.getByRole('button', { name: 'Remove last body weight' })).toBeEnabled();
    await expect(fat.getByRole('button', { name: 'Remove last body weight' })).toBeVisible();
    await expect(fat.getByRole('button', { name: 'Remove last body weight' })).toBeEnabled();
    await muscle.getByRole('button', { name: 'Show information about Muscle gain' }).click();
    await expect(muscle).toContainText('Gompertz model predicts lean body mass development.');
    await fat.getByRole('button', { name: 'Show information about Fat loss' }).click();
    await expect(fat).toContainText('Thomas–Martin–Heymsfield model predicts body-weight changes');
    await expect(muscle.locator('.range-selector button', { hasText: '6 months' })).toBeVisible();
    await expect(muscle.locator('.range-selector button.active')).toHaveText('1 year');
    await expect(muscle.locator('.line-chart svg')).toHaveAttribute('role', 'img');
    await expect(muscle.locator('.measurement-dot')).toHaveCount(1);
    const fatDateLabels = await fat.locator('.x-axis-label').allTextContents();
    expect(fatDateLabels.length).toBeGreaterThan(1);
    let year = 2026;
    let previousMonth = Number(fatDateLabels[0].split('.')[0]);
    const fatLabelDates = fatDateLabels.map((label) => {
        const [month, day] = label.split('.').map(Number);
        if (month < previousMonth) year += 1;
        previousMonth = month;
        return Date.UTC(year, month - 1, day);
    });
    for (let index = 1; index < fatLabelDates.length; index += 1) {
        expect(fatLabelDates[index] - fatLabelDates[index - 1]).toBe(14 * 24 * 60 * 60 * 1000);
    }
    const fatSvgBox = await fat.locator('.line-chart svg').boundingBox();
    const firstFatLabelBox = await fat.locator('.x-axis-label').first().boundingBox();
    expect(firstFatLabelBox.x).toBeGreaterThanOrEqual(fatSvgBox.x + (48 / 720) * fatSvgBox.width);

    const chartBox = await muscle.locator('.line-chart svg').boundingBox();
    await muscle.locator('.line-chart svg').dispatchEvent('mousemove', {
        bubbles: true,
        clientX: chartBox.x + 20,
        clientY: chartBox.y + 200,
    });
    await expect(muscle.locator('.line-tooltip')).toContainText('kg');
    await expect(muscle.locator('.line-tooltip strong')).toContainText('Jan 2026');

    const graphBox = await muscle.locator('.line-chart').boundingBox();
    await muscle.locator('.line-chart svg').dispatchEvent('mousemove', {
        bubbles: true,
        clientX: chartBox.x + chartBox.width - 1,
        clientY: chartBox.y + 200,
    });
    const tooltipBox = await muscle.locator('.line-tooltip').boundingBox();
    expect(tooltipBox.x).toBeGreaterThanOrEqual(graphBox.x);
    expect(tooltipBox.x + tooltipBox.width).toBeLessThanOrEqual(graphBox.x + graphBox.width);
});

test('measurement cards show mobile controls and save a new series value', async ({ page }) => {
    await seedDashboard(['measurement']);
    await page.goto('/');

    const chart = page.locator('.chart-measurement');
    await expect(chart.getByRole('checkbox', { name: 'Show trend line' })).toBeChecked();
    await expect(chart.getByRole('button', { name: 'Add another measurement' })).toBeVisible();
    await expect(chart.locator('.measurement-chart-legend')).toHaveCount(0);
    await chart.getByRole('button', { name: 'Add another measurement' }).click();
    await chart.getByLabel('Select measurement type').selectOption('weight');

    const weightInput = chart.getByRole('textbox', { name: 'Weight', exact: true });
    await expect(weightInput).toBeVisible();
    await expect(chart.getByLabel('Choose color for Weight')).toBeVisible();
    await expect(chart.getByRole('button', { name: 'Save Weight value' })).toBeVisible();
    const revertButton = chart.getByRole('button', { name: 'Remove last Weight value' });
    await expect(revertButton).toBeDisabled();
    await weightInput.fill('82.4');
    await chart.getByRole('button', { name: 'Save Weight value' }).click();
    await expect(chart.locator('.measurement-bar')).toHaveCount(1);
    await expect(chart.locator('.measurement-grid-line')).not.toHaveCount(0);
    await expect(revertButton).toBeEnabled();
    await revertButton.click();
    await expect(chart.locator('.measurement-bar')).toHaveCount(0);
});

test('completed events chart has a value axis and single-line truncated labels', async ({ page }) => {
    await seedDashboard(['bar']);
    await page.goto('/');

    const chart = page.locator('.chart-bar');
    await expect(chart.locator('.bar-axis-label')).toHaveText(['0', '1', '2']);
    await expect(chart.locator('.bar-grid-line')).toHaveCount(3);
    await expect(chart.locator('.bar-label').first()).toHaveCSS('white-space', 'nowrap');
    await expect(chart.locator('.bar-label').first()).toHaveCSS('text-overflow', 'ellipsis');
});

test('initializes an unconfigured muscle chart from the starting body weight', async ({ page }) => {
    const tracks = await seedDashboard(['muscle'], ['muscle'], { uninitializedMuscle: true });
    await page.goto('/');

    const socketUpdate = await waitForDashboardUpdate();
    await page.getByRole('button', { name: 'Create chart' }).click();
    const dashboard = await socketUpdate.update;
    socketUpdate.close();

    expect(dashboard.charts[0]).toMatchObject({
        id: tracks.muscle._id.toString(),
        initialWeight: 80,
    });
    await expect(page.locator('.chart-muscle')).toContainText('Initial LBM 60.0 kg');
});
