const publishDashboardUpdate = require('../dashboard/utils/publishDashboardUpdate');
const reindexDashboardCharts = require('../dashboard/utils/reindexDashboardCharts');

function DeleteTrack({ models }) {
    return async function deleteTrack({ params: { trackId }, req }) {
        await models.Track.findByIdAndDelete(trackId);
        const series = await models.TrackDataSeries.find({ trackId }).select('_id').lean();
        await models.TrackedData.deleteMany({
            seriesId: { $in: series.map((item) => item._id) },
        });
        await models.TrackDataSeries.deleteMany({ trackId });
        await models.RemoteDashboardChart.deleteOne({ trackId });
        const charts = await models.RemoteDashboardChart.find().sort({ order: 1 }).lean();
        await reindexDashboardCharts(models, charts);
        await publishDashboardUpdate(req, models);

        return {
            status: 'success',
        };
    };
}

module.exports = DeleteTrack;
