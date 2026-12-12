function getOrCreateTrackDataSeries(models, trackId, type) {
    return models.TrackDataSeries.findOneAndUpdate(
        { trackId, type },
        { $setOnInsert: { trackId, type, color: '#2563eb' } },
        { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    );
}

module.exports = getOrCreateTrackDataSeries;
