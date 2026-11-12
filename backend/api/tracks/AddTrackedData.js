function AddTrackedData({ models }) {
    return async function addTrackedData({
        params: { trackId },
        data: { type, value, date, colorId, color },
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

        let savedColorId = colorId || null;
        if (!savedColorId) {
            const savedColor = await new models.TrackColor({
                color: typeof color === 'string' && color ? color : '#2563eb',
            }).save();
            savedColorId = savedColor._id;
        }
        const measurement = await new models.TrackedData({
            trackId,
            type,
            value,
            date: parsedDate,
            colorId: savedColorId,
        }).save();
        const result = { status: 'success', id: measurement._id.toString() };
        const { getDashboard } = require('../dashboard/GetDashboard');
        req?.app.get('io')?.emit('dashboard:updated', await getDashboard({ models }));
        return result;
    };
}

module.exports = AddTrackedData;
