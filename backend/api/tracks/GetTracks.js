function GetTracks({ models }) {
    return async function getTracks() {
        const tracks = await models.Track.find().sort({ _id: 1 });
        return tracks.map((track) => ({
            id: track._id.toString(),
            chartType: track.chartType,
        }));
    };
}

module.exports = GetTracks;
