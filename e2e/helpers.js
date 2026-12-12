const mongoose = require('../backend/node_modules/mongoose');

const User = require('../backend/models/User');
const Tag = require('../backend/models/Tag');
const Event = require('../backend/models/Event');
const Track = require('../backend/models/Track');
const TrackedData = require('../backend/models/TrackedData');
const TrackDataSeries = require('../backend/models/TrackDataSeries');
const RemoteDashboardChart = require('../backend/models/RemoteDashboardChart');

const backendURL = `http://127.0.0.1:${process.env.PORT || 3100}`;

async function connectDatabase() {
    if (mongoose.connection.readyState !== 1) {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fitness_e2e');
    }
}

async function clearDatabase() {
    await connectDatabase();
    await Promise.all([
        User.deleteMany({}),
        Tag.deleteMany({}),
        Event.deleteMany({}),
        Track.deleteMany({}),
        TrackedData.deleteMany({}),
        TrackDataSeries.deleteMany({}),
        RemoteDashboardChart.deleteMany({}),
    ]);
}

async function clearEvents() {
    await connectDatabase();
    await Event.deleteMany({});
}

async function seedDashboard(
    chartTypes = ['bar', 'pie'],
    availableChartTypes = chartTypes,
    { uninitializedMuscle = false } = {},
) {
    await clearDatabase();
    const tag = await Tag.create({ name: 'Training', color: '#2563eb' });
    await Event.create([
        { name: 'Run', date: '2026-01-05', tag: tag._id },
        { name: 'Run', date: '2026-01-10', tag: tag._id },
        { name: 'Swim', date: '2026-01-12', tag: tag._id },
    ]);
    await User.create({
        age: 30,
        height: 180,
        weight: 80,
        currentBodyFatPct: 20,
        activityLevel: 1.5,
        dailyCalorieIntake: 2200,
        isMale: true,
        wrist: 18,
        ankle: 23,
        experienceLevel: 1,
    });

    const tracks = {};
    for (const chartType of availableChartTypes) {
        const track = await Track.create({
            chartType,
            initialWeight: chartType === 'muscle' && !uninitializedMuscle
                ? 80
                : chartType === 'fat' ? 80 : null,
            initialBodyFatPct: ['muscle', 'fat'].includes(chartType) ? 25 : null,
            startDate: new Date('2026-01-01T00:00:00.000Z'),
        });
        tracks[chartType] = track;
    }
    if (tracks.muscle && !uninitializedMuscle) {
        const series = await TrackDataSeries.create({
            trackId: tracks.muscle._id,
            type: 'lbm',
            color: '#2563eb',
        });
        await TrackedData.create({
            seriesId: series._id,
            value: 62,
            date: new Date('2026-01-15T00:00:00.000Z'),
        });
    }
    if (tracks.fat) {
        const series = await TrackDataSeries.create({
            trackId: tracks.fat._id,
            type: 'fatMass',
            color: '#dc2626',
        });
        await TrackedData.create({
            seriesId: series._id,
            value: 15,
            date: new Date('2026-01-15T00:00:00.000Z'),
        });
    }
    await RemoteDashboardChart.create(chartTypes.map((chartType, order) => ({
            trackId: tracks[chartType]._id,
            order,
        })));
    return tracks;
}

async function apiRequest(path, options = {}) {
    const response = await fetch(`${backendURL}/1.0${path}`, {
        headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
        ...options,
    });
    const body = await response.json().catch(() => null);
    if (!response.ok) {
        throw new Error(`${response.status}: ${body?.message || 'Request failed'}`);
    }
    return body;
}

async function waitForDashboardUpdate() {
    const { io } = require('../dashboard/node_modules/socket.io-client');
    const socket = io(backendURL, { reconnection: false });
    await new Promise((resolve, reject) => {
        socket.once('connect', resolve);
        socket.once('connect_error', reject);
    });
    const update = new Promise((resolve) => socket.once('dashboard:updated', resolve));
    return {
        update,
        close: () => socket.close(),
    };
}

async function closeDatabase() {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }
}

module.exports = {
    apiRequest,
    clearDatabase,
    clearEvents,
    closeDatabase,
    seedDashboard,
    waitForDashboardUpdate,
};
