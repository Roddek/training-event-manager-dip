const { NotFoundError } = require('../../common/errors');
const { getDashboard } = require('./GetDashboard');
const publishDashboardUpdate = require('./utils/publishDashboardUpdate');
const reindexDashboardCharts = require('./utils/reindexDashboardCharts');

module.exports = ({ models }) => async ({ data: { trackId }, req }) => {
    const track = await models.Track.findById(trackId);
    if (!track) throw new NotFoundError('Chart not found');

    const existing = await models.RemoteDashboardChart.findOne({ trackId });
    if (!existing) {
        const charts = await models.RemoteDashboardChart.find().sort({ order: 1 }).lean();
        await reindexDashboardCharts(models, charts);
        await models.RemoteDashboardChart.create({ trackId, order: charts.length });
    }

    const result = await getDashboard({ models });
    await publishDashboardUpdate(req, models, result);
    
    return result;
};
