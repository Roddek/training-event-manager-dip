function DeleteTrack({ models }) {
    return async function deleteTrack({ params: { trackId } }) {
        await models.Track.findByIdAndDelete(trackId);
        await models.TrackedLBM.deleteMany({ trackId });
        await models.TrackedFatMass.deleteMany({ trackId });

        return {
            status: 'success',
        };
    };
}

module.exports = DeleteTrack;
