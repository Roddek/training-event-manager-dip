const { ValidationError } = require('../../common/errors');
const { getDashboard } = require('./GetDashboard');
const publishDashboardUpdate = require('./utils/publishDashboardUpdate');
const reindexDashboardCharts = require('./utils/reindexDashboardCharts');

module.exports = ({ models }) => async ({ data: { trackIds }, req }) => {
    if (
        !Array.isArray(trackIds) ||
        trackIds.some((id) => typeof id !== 'string') ||
        new Set(trackIds).size !== trackIds.length
    ) {
        throw new ValidationError('trackIds must be an array of chart identifiers');
    }
    const charts = await models.RemoteDashboardChart.find().lean();
    const existing = new Set(charts.map((entry) => entry.trackId.toString()));
    if (trackIds.some((id) => !existing.has(id)) || trackIds.length !== existing.size) {
        throw new ValidationError('trackIds must contain exactly the selected charts');
    }

    const chartByTrackId = new Map(charts.map((chart) => [chart.trackId.toString(), chart]));
    const orderedCharts = trackIds.map((trackId) => chartByTrackId.get(trackId));
    await reindexDashboardCharts(models, orderedCharts);
    const result = await getDashboard({ models });
    await publishDashboardUpdate(req, models, result);
    return result;
};
