const publishDashboardUpdate = require('../dashboard/utils/publishDashboardUpdate');

function DeleteTrackedData({ models }) {
    return async function deleteTrackedData({ params: { trackId, trackedDataId }, req }) {
        const series = await models.TrackDataSeries.find({ trackId }).select('_id').lean();
        await models.TrackedData.findOneAndDelete({
            _id: trackedDataId,
            seriesId: { $in: series.map((item) => item._id) },
        });
        await publishDashboardUpdate(req, models);
        return { status: 'success' };
    };
}

module.exports = DeleteTrackedData;
