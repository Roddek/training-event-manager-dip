const { ValidationError } = require('../../common/errors');
const { getDashboard, ensureDashboard } = require('./GetDashboard');

module.exports = ({ models }) => async ({ data: { trackIds }, req }) => {
    if (!Array.isArray(trackIds) || trackIds.some((id) => typeof id !== 'string')) {
        throw new ValidationError('trackIds must be an array of chart identifiers');
    }
    const dashboard = await ensureDashboard(models);
    const existing = new Set(dashboard.charts.map((entry) => entry.trackId.toString()));
    if (trackIds.some((id) => !existing.has(id)) || trackIds.length !== existing.size) {
        throw new ValidationError('trackIds must contain exactly the selected charts');
    }
    dashboard.charts = trackIds.map((trackId, order) => ({ trackId, order }));
    await dashboard.save();
    const result = await getDashboard({ models });
    req.app.get('io')?.emit('dashboard:updated', result);
    return result;
};
