function DeleteTrack({ models }) {
    return async function deleteTrack({ params: { trackId }, req }) {
        await models.Track.findByIdAndDelete(trackId);
        await models.TrackedLBM.deleteMany({ trackId });
        await models.TrackedFatMass.deleteMany({ trackId });
        const dashboard = models.RemoteDashboard
            ? await models.RemoteDashboard.findOne({ key: 'default' })
            : null;
        if (dashboard) {
            dashboard.charts = dashboard.charts
                .filter((entry) => entry.trackId.toString() !== trackId)
                .map((entry, order) => ({ trackId: entry.trackId, order }));
            await dashboard.save();
            if (req?.app?.get('io')) {
                const { getDashboard } = require('../dashboard/GetDashboard');
                req.app.get('io').emit('dashboard:updated', await getDashboard({ models }));
            }
        }

        return {
            status: 'success',
        };
    };
}

module.exports = DeleteTrack;
