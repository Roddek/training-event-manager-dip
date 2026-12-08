const getTrackData = require('../tracks/getTrackData');

function serializeTrack(track, trackData, order) {
    return {
        id: track._id.toString(),
        chartType: track.chartType,
        initialWeight: track.initialWeight ?? null,
        initialBodyFatPct: track.initialBodyFatPct ?? null,
        startDate: (track.startDate || track._id.getTimestamp()).toISOString(),
        order,
        ...trackData,
    };
}

async function getDashboard({ models }) {
    const entries = await models.RemoteDashboardChart.find().sort({ order: 1 }).lean();
    const tracks = await models.Track.find({
        _id: { $in: entries.map((entry) => entry.trackId) },
    }).lean();
    const trackById = new Map(tracks.map((track) => [track._id.toString(), track]));
    const charts = [];

    for (const entry of entries) {
        const track = trackById.get(entry.trackId.toString());
        if (!track) continue;
        charts.push(serializeTrack(track, await getTrackData(models, track._id), entry.order));
    }

    const [events, user] = await Promise.all([
        models.Event.find().populate({ path: 'tag' }).lean(),
        models.User.findOne().lean(),
    ]);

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
