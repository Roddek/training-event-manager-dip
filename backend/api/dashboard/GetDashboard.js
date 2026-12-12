const getTrackData = require('../tracks/getTrackData');
const getTrackPrediction = require('../tracks/getTrackPrediction');

function serializeTrack(track, trackData, order, user) {
    const prediction = getTrackPrediction(track, user);

    return {
        id: track._id.toString(),
        chartType: track.chartType,
        initialWeight: track.initialWeight ?? null,
        initialBodyFatPct: track.initialBodyFatPct ?? null,
        startDate: (track.startDate || track._id.getTimestamp()).toISOString(),
        order,
        ...(prediction ? { prediction } : {}),
        ...trackData,
    };
}

async function getDashboard({ models }) {
    const [entries, events, user] = await Promise.all([
        models.RemoteDashboardChart.find().sort({ order: 1 }).lean(),
        models.Event.find().populate({ path: 'tag' }).lean(),
        models.User.findOne().lean(),
    ]);
    const tracks = await models.Track.find({
        _id: { $in: entries.map((entry) => entry.trackId) },
    }).lean();
    const trackById = new Map(tracks.map((track) => [track._id.toString(), track]));
    const charts = (await Promise.all(entries.map(async (entry) => {
        const track = trackById.get(entry.trackId.toString());
        if (!track) return null;

        return serializeTrack(
            track,
            await getTrackData(models, track._id),
            entry.order,
            user,
        );
    }))).filter(Boolean);

    return {
        charts,
        events: events.map((event) => ({
            name: event.name,
            date: event.date,
            ...(event.tag
                ? {
                    tag: {
                        id: event.tag._id.toString(),
                        name: event.tag.name,
                        color: event.tag.color,
                    },
                }
                : {}),
        })),
        user: user || null,
    };
}

function getDashboardEndpoint({ models }) {
    return () => getDashboard({ models });
}

module.exports = getDashboardEndpoint;
module.exports.getDashboard = getDashboard;
module.exports.serializeTrack = serializeTrack;
