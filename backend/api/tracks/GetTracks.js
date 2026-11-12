function GetTracks({ models }) {
    return async function getTracks() {
        const tracks = await models.Track.find().sort({ _id: 1 }).lean();
        return Promise.all(tracks.map(async (track) => {
            const trackedData = await models.TrackedData.find({ trackId: track._id })
                .sort({ date: 1 })
                .lean();
            const colorIds = trackedData
                .map((measurement) => measurement.colorId)
                .filter(Boolean);
            const trackColors = await models.TrackColor.find({ _id: { $in: colorIds } }).lean();
            const normalizedData = [
                ...trackedData.map((measurement) => ({
                    id: measurement._id.toString(),
                    value: measurement.value,
                    type: measurement.type,
                    date: measurement.date.toISOString(),
                    colorId: measurement.colorId?.toString() || null,
                })),
            ].sort((first, second) => first.date.localeCompare(second.date));

            return {
                id: track._id.toString(),
                chartType: track.chartType,
                initialLBM: track.initialLBM,
                startDate: (track.startDate || track._id.getTimestamp()).toISOString(),
                trackColors: trackColors.map((trackColor) => ({
                    id: trackColor._id.toString(),
                    color: trackColor.color,
                })),
                trackedDatas: normalizedData,
            };
        }));
    };
}

module.exports = GetTracks;
