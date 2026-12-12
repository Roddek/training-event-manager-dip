require('dotenv').config();
const mongoose = require('mongoose');
const { Schema } = mongoose;
const TrackedData = require('../models/TrackedData');
const TrackDataSeries = require('../models/TrackDataSeries');
const RemoteDashboardChart = require('../models/RemoteDashboardChart');

const LegacyTrackColor = mongoose.model('TrackColor', new Schema({ color: String }));
const LegacyRemoteDashboard = mongoose.model(
    'RemoteDashboard',
    new Schema({
        key: String,
        charts: [{ trackId: Schema.Types.ObjectId, order: Number }],
    }),
);

async function migrateTrackedData() {
    const dataCollection = TrackedData.collection;
    const oldData = await dataCollection
        .find({ seriesId: { $exists: false } })
        .sort({ date: -1, _id: -1 })
        .toArray();
    const colorIds = oldData.map((item) => item.colorId).filter(Boolean);
    const colors = await LegacyTrackColor.collection
        .find({ _id: { $in: colorIds } })
        .toArray();
    const colorById = new Map(colors.map((item) => [item._id.toString(), item.color]));
    const groups = new Map();

    for (const item of oldData) {
        if (!item.trackId || !item.type) {
            throw new Error(`Tracked data ${item._id} is missing its track or type`);
        }
        const key = `${item.trackId.toString()}\u0000${item.type}`;
        if (!groups.has(key)) {
            const color = item.colorId
                ? colorById.get(item.colorId.toString())
                : undefined;
            groups.set(key, { trackId: item.trackId, type: item.type, color });
        }
    }

    const seriesByKey = new Map();
    for (const [key, values] of groups) {
        const series = await TrackDataSeries.findOneAndUpdate(
            { trackId: values.trackId, type: values.type },
            {
                $setOnInsert: {
                    trackId: values.trackId,
                    type: values.type,
                    color: values.color || '#2563eb',
                },
            },
            { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
        ).lean();
        seriesByKey.set(key, series._id);
    }

    const operations = oldData.map((item) => ({
        updateOne: {
            filter: { _id: item._id, seriesId: { $exists: false } },
            update: {
                $set: { seriesId: seriesByKey.get(`${item.trackId.toString()}\u0000${item.type}`) },
                $unset: { trackId: '', type: '', colorId: '' },
            },
        },
    }));

    for (let offset = 0; offset < operations.length; offset += 500) {
        await dataCollection.bulkWrite(operations.slice(offset, offset + 500));
    }

    return oldData.length;
}

async function validateDashboardCollection() {
    const dashboardCollection = LegacyRemoteDashboard.collection;
    const otherDashboards = await dashboardCollection.countDocuments({ key: { $ne: 'default' } });
    if (otherDashboards) {
        throw new Error('Found non-default dashboards; migrate them manually before continuing');
    }
}

async function migrateDashboardCharts() {
    const dashboardCollection = LegacyRemoteDashboard.collection;
    const dashboard = await dashboardCollection.findOne({ key: 'default' });
    const seenTrackIds = new Set();
    const charts = (dashboard?.charts || [])
        .slice()
        .sort((first, second) => first.order - second.order)
        .filter((chart) => {
            const trackId = chart.trackId.toString();
            if (seenTrackIds.has(trackId)) return false;
            seenTrackIds.add(trackId);
            return true;
        });

    for (const [order, chart] of charts.entries()) {
        await RemoteDashboardChart.updateOne(
            { trackId: chart.trackId },
            { $setOnInsert: { trackId: chart.trackId, order } },
            { upsert: true },
        );
    }

    return charts.length;
}

async function dropCollectionIfPresent(collection) {
    const exists = await mongoose.connection.db
        .listCollections({ name: collection.collectionName })
        .hasNext();
    if (exists) await collection.drop();
}

async function migrate() {
    const skipDashboardCharts = process.argv.includes('--skip-dashboard-charts');
    const dropSamples = process.argv.includes('--drop-samples');

    await TrackDataSeries.init();
    await RemoteDashboardChart.init();
    if (!skipDashboardCharts) await validateDashboardCollection();

    const migratedDataCount = await migrateTrackedData();
    const migratedChartCount = skipDashboardCharts ? 0 : await migrateDashboardCharts();

    await dropCollectionIfPresent(LegacyTrackColor.collection);
    await dropCollectionIfPresent(LegacyRemoteDashboard.collection);
    if (dropSamples) await dropCollectionIfPresent(mongoose.connection.db.collection('samples'));

    console.log(`Migrated ${migratedDataCount} tracked data records.`);
    if (skipDashboardCharts) {
        console.log('Skipped legacy dashboard chart selections.');
    } else {
        console.log(`Migrated ${migratedChartCount} dashboard chart selections.`);
    }
    if (dropSamples) console.log('Removed the legacy samples collection.');
}

async function main() {
    if (!process.env.MONGO_URI) {
        throw new Error('MONGO_URI must be set before running this migration');
    }
    await mongoose.connect(process.env.MONGO_URI);
    await migrate();
}

main()
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(async () => {
        if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
    });
