function DeleteTrackedFatMass({ models }) {
    return async function deleteTrackedFatMass({ params: { trackId, trackedFatMassId } }) {
        await models.TrackedFatMass.findOneAndDelete({ _id: trackedFatMassId, trackId });
        return { status: 'success' };
    };
}

module.exports = DeleteTrackedFatMass;
