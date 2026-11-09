function AddTrackedFatMass({ models }) {
    return async function addTrackedFatMass({ params: { trackId }, data: { fatMassKg, date } }) {
        const { ValidationError } = require('../../common/errors');
        const track = await models.Track.findById(trackId);
        const parsedDate = date ? new Date(date) : new Date();

        if (!track || track.chartType !== 'fat') {
            throw new ValidationError('Fat-loss track was not found');
        }
        if (
            !Number.isFinite(fatMassKg) ||
            fatMassKg <= 0 ||
            Number.isNaN(parsedDate.getTime())
        ) {
            throw new ValidationError('Fat mass and date must be valid positive values');
        }

        const measurement = await new models.TrackedFatMass({
            trackId,
            fatMassKg,
            date: parsedDate,
        }).save();
        return { status: 'success', id: measurement._id.toString() };
    };
}

module.exports = AddTrackedFatMass;
