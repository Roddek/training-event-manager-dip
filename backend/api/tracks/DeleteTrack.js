function DeleteTrack({ models }) {
    return async function deleteTrack({ params: { trackId } }) {
        await models.Track.findByIdAndDelete(trackId);

        return {
            status: 'success',
        };
    };
}

module.exports = DeleteTrack;
