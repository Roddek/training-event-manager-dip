const getOrCreateTrackDataSeries = require('../dashboard/utils/getOrCreateTrackDataSeries');
const publishDashboardUpdate = require('../dashboard/utils/publishDashboardUpdate');

function AddTrackedData({ models }) {
    return async function addTrackedData({
        params: { trackId },
        data: { type, value, date },
        req,
    }) {
        const { ValidationError } = require('../../common/errors');
        const { TRACKED_DATA_TYPES } = require('../../models/TrackedData');
        const track = await models.Track.findById(trackId);
        const parsedDate = date ? new Date(date) : new Date();

        if (!track) throw new ValidationError('Track was not found');
        if (
            !TRACKED_DATA_TYPES.includes(type) ||
            !Number.isFinite(value) ||
            value < 0 ||
            Number.isNaN(parsedDate.getTime())
        ) {
            throw new ValidationError('Tracked data type, value and date must be valid');
        }

        const series = await getOrCreateTrackDataSeries(models, trackId, type);
        const measurement = await new models.TrackedData({
            seriesId: series._id,
            value,
            date: parsedDate,
        }).save();
        const result = { status: 'success', id: measurement._id.toString() };
        await publishDashboardUpdate(req, models);
        return result;
    };
}

module.exports = AddTrackedData;
