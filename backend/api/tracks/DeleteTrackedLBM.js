function DeleteTrackedLBM({ models }) {
    return async function deleteTrackedLBM({ params: { trackId, trackedLBMId } }) {
        await models.TrackedLBM.findOneAndDelete({ _id: trackedLBMId, trackId });
        return { status: 'success' };
    };
}

module.exports = DeleteTrackedLBM;
