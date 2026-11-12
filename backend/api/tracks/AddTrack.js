const TRACK_TYPES = ['bar', 'pie', 'muscle', 'fat', 'measurement'];

function AddTrack({ models }) {
    return async function addTrack({ data: { chartType } }) {
        const { ValidationError } = require('../../common/errors');

        if (!TRACK_TYPES.includes(chartType)) {
            throw new ValidationError('Unsupported track chart type');
        }

        const track = new models.Track({ chartType, startDate: new Date() });
        await track.save();

        return {
            status: 'success',
            id: track._id.toString(),
        };
    };
}

module.exports = AddTrack;
