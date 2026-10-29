function AddTrackedLBM({ models }) {
    return async function addTrackedLBM({ params: { trackId }, data: { lbm, date } }) {
        const { ValidationError } = require('../../common/errors');
        const track = await models.Track.findById(trackId);
        const parsedDate = date ? new Date(date) : new Date();

        if (
            !track ||
            track.chartType !== 'muscle' ||
            !Number.isFinite(track.initialLBM)
        ) {
            throw new ValidationError('Muscle track was not found or is not initialized');
        }
        if (!Number.isFinite(lbm) || lbm <= 0 || Number.isNaN(parsedDate.getTime())) {
            throw new ValidationError('LBM and date must be valid positive values');
        }

        const measurement = await new models.TrackedLBM({
            trackId,
            lbm,
            date: parsedDate,
        }).save();
        return { status: 'success', id: measurement._id.toString() };
    };
}

module.exports = AddTrackedLBM;
