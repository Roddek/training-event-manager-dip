async function getTrackData(models, trackId) {
    const series = await models.TrackDataSeries.find({ trackId }).sort({ type: 1 }).lean();
    const seriesById = new Map(series.map((item) => [item._id.toString(), item]));
    const trackedDatas = await models.TrackedData.find({
        seriesId: { $in: series.map((item) => item._id) },
    })
        .sort({ date: 1 })
        .lean();

    return {
        trackDataSeries: series.map((item) => ({
            id: item._id.toString(),
            type: item.type,
            color: item.color,
        })),
        trackedDatas: trackedDatas.map((item) => {
            const itemSeries = seriesById.get(item.seriesId.toString());
            if (!itemSeries) {
                throw new Error(`Tracked data ${item._id} has no matching data series`);
            }
            return {
                id: item._id.toString(),
                value: item.value,
                type: itemSeries.type,
                date: item.date.toISOString(),
            };
        }).sort((first, second) => first.date.localeCompare(second.date)),
    };
}

module.exports = getTrackData;
