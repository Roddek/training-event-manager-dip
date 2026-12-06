const TRACK_TYPES = ['bar', 'pie', 'muscle', 'fat', 'measurement'];

function AddTrack({ models }) {
    return async function addTrack({ data: { chartType, initialBodyFatPct } }) {
        const { ValidationError } = require('../../common/errors');

        if (!TRACK_TYPES.includes(chartType)) {
            throw new ValidationError('Unsupported track chart type');
        }
        if (
            initialBodyFatPct != null &&
            (!Number.isFinite(initialBodyFatPct) || initialBodyFatPct < 0 || initialBodyFatPct >= 100)
        ) {
            throw new ValidationError('Initial body-fat percentage must be a valid percentage below 100');
        }

        const track = new models.Track({
            chartType,
            initialBodyFatPct: initialBodyFatPct ?? null,
            startDate: new Date(),
        });
        await track.save();

        return {
            status: 'success',
            id: track._id.toString(),
        };
    };
}

module.exports = AddTrack;
