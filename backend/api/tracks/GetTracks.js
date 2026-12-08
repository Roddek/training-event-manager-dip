const getTrackData = require('./getTrackData');

function GetTracks({ models }) {
    return async function getTracks() {
        const tracks = await models.Track.find().sort({ _id: 1 }).lean();
        return Promise.all(tracks.map(async (track) => {
            const trackData = await getTrackData(models, track._id);

            return {
                id: track._id.toString(),
                chartType: track.chartType,
                initialWeight: track.initialWeight ?? null,
                initialBodyFatPct: track.initialBodyFatPct ?? null,
                startDate: (track.startDate || track._id.getTimestamp()).toISOString(),
                ...trackData,
            };
        }));
    };
}

module.exports = GetTracks;
