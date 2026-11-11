const { NotFoundError } = require('../../common/errors');
const { getDashboard, ensureDashboard } = require('./GetDashboard');

module.exports = ({ models }) => async ({ data: { trackId }, req }) => {
    const track = await models.Track.findById(trackId);
    if (!track) throw new NotFoundError('Chart not found');
    const dashboard = await ensureDashboard(models);
    if (!dashboard.charts.some((entry) => entry.trackId.toString() === trackId)) {
        dashboard.charts.push({ trackId, order: dashboard.charts.length });
        await dashboard.save();
    }
    const result = await getDashboard({ models });
    req.app.get('io')?.emit('dashboard:updated', result);
    return result;
};
