const { getDashboard, ensureDashboard } = require('./GetDashboard');

module.exports = ({ models }) => async ({ params: { trackId }, req }) => {
    const dashboard = await ensureDashboard(models);
    dashboard.charts = dashboard.charts
        .filter((entry) => entry.trackId.toString() !== trackId)
        .map((entry, order) => ({ trackId: entry.trackId, order }));
    await dashboard.save();
    const result = await getDashboard({ models });
    req.app.get('io')?.emit('dashboard:updated', result);
    return result;
};
