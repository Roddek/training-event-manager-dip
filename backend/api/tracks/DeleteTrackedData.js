function DeleteTrackedData({ models }) {
    return async function deleteTrackedData({ params: { trackId, trackedDataId }, req }) {
        await models.TrackedData.findOneAndDelete({ _id: trackedDataId, trackId });
        const { getDashboard } = require('../dashboard/GetDashboard');
        req?.app.get('io')?.emit('dashboard:updated', await getDashboard({ models }));
        return { status: 'success' };
    };
}

module.exports = DeleteTrackedData;
