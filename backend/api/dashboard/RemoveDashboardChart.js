const { getDashboard } = require('./GetDashboard');
const publishDashboardUpdate = require('./utils/publishDashboardUpdate');
const reindexDashboardCharts = require('./utils/reindexDashboardCharts');

module.exports = ({ models }) => async ({ params: { trackId }, req }) => {
    await models.RemoteDashboardChart.deleteOne({ trackId });
    const charts = await models.RemoteDashboardChart.find().sort({ order: 1 }).lean();
    await reindexDashboardCharts(models, charts);
    const result = await getDashboard({ models });
    await publishDashboardUpdate(req, models, result);
    
    return result;
};
