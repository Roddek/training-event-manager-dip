const DASHBOARD_KEY = 'default';

function serializeTrack(track, measurements, order) {
    return {
        id: track._id.toString(),
        chartType: track.chartType,
        initialLBM: track.initialLBM,
        startDate: track.startDate ? track.startDate.toISOString() : null,
        order,
        trackedLBMs: measurements.lbm.map((item) => ({
            id: item._id.toString(),
            lbm: item.lbm,
            date: item.date.toISOString(),
        })),
        trackedFatMasses: measurements.fat.map((item) => ({
            id: item._id.toString(),
            fatMassKg: item.fatMassKg,
            date: item.date.toISOString(),
        })),
    };
}

async function ensureDashboard(models) {
    return models.RemoteDashboard.findOneAndUpdate(
        { key: DASHBOARD_KEY },
        { $setOnInsert: { key: DASHBOARD_KEY, charts: [] } },
        { upsert: true, returnDocument: 'after' },
    );
}

async function getDashboard({ models }) {
    const dashboard = await ensureDashboard(models);
    const entries = [...dashboard.charts].sort((a, b) => a.order - b.order);
    const tracks = await models.Track.find({
        _id: { $in: entries.map((entry) => entry.trackId) },
    }).lean();
    const trackById = new Map(tracks.map((track) => [track._id.toString(), track]));
    const charts = [];

    for (const entry of entries) {
        const track = trackById.get(entry.trackId.toString());
        if (!track) continue;
        const [lbm, fat] = await Promise.all([
            models.TrackedLBM.find({ trackId: track._id }).sort({ date: 1 }).lean(),
            models.TrackedFatMass.find({ trackId: track._id }).sort({ date: 1 }).lean(),
        ]);
        charts.push(serializeTrack(track, { lbm, fat }, entry.order));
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
            isDone: event.isDone,
            ...(event.tag
                ? { tag: { id: event.tag._id.toString(), name: event.tag.name, color: event.tag.color } }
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
module.exports.ensureDashboard = ensureDashboard;
module.exports.DASHBOARD_KEY = DASHBOARD_KEY;
