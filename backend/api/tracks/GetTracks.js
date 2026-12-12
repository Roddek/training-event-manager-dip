const getTrackData = require('./getTrackData');
const getTrackPrediction = require('./getTrackPrediction');

function GetTracks({ models }) {
    return async function getTracks() {
        const tracks = await models.Track.find().sort({ _id: 1 }).lean();
        const hasPredictionTracks = tracks.some((track) =>
            ['muscle', 'fat'].includes(track.chartType),
        );
        const user = hasPredictionTracks
            ? await models.User.findOne().lean()
            : null;

        return Promise.all(tracks.map(async (track) => {
            const trackData = await getTrackData(models, track._id);
            const prediction = getTrackPrediction(track, user);

            return {
                id: track._id.toString(),
                chartType: track.chartType,
                initialWeight: track.initialWeight ?? null,
                initialBodyFatPct: track.initialBodyFatPct ?? null,
                startDate: (track.startDate || track._id.getTimestamp()).toISOString(),
                ...(prediction ? { prediction } : {}),
                ...trackData,
            };
        }));
    };
}

module.exports = GetTracks;
