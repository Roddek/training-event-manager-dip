function EditTrack({ models }) {
    return async function editTrack({ params: { trackId }, data }) {
        const { ValidationError } = require('../../common/errors');
        const track = await models.Track.findById(trackId);

        if (!track) {
            throw new ValidationError('Track was not found');
        }

        if (track.chartType !== 'muscle') {
            throw new ValidationError('Only muscle tracks can be updated');
        }

        const { initialLBM, startDate } = data;
        if (
            initialLBM !== undefined &&
            (track.initialLBM !== null && track.initialLBM !== undefined
                ? initialLBM !== track.initialLBM
                : !Number.isFinite(initialLBM) || initialLBM <= 0)
        ) {
            throw new ValidationError('Initial LBM can only be set once');
        }

        if (
            initialLBM !== undefined &&
            (track.initialLBM === null || track.initialLBM === undefined)
        ) {
            const parsedStartDate = startDate ? new Date(startDate) : new Date();
            if (Number.isNaN(parsedStartDate.getTime())) {
                throw new ValidationError('Start date must be a valid date');
            }
            track.initialLBM = initialLBM;
            track.startDate = parsedStartDate;
        }
        if (
            startDate !== undefined &&
            (track.startDate === null || track.startDate === undefined)
        ) {
            const parsedStartDate = new Date(startDate);
            if (Number.isNaN(parsedStartDate.getTime())) {
                throw new ValidationError('Start date must be a valid date');
            }
            track.startDate = parsedStartDate;
        }
        await track.save();

        return { status: 'success' };
    };
}

module.exports = EditTrack;
