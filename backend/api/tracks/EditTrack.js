function EditTrack({ models }) {
    return async function editTrack({ params: { trackId }, data }) {
        const { ValidationError } = require('../../common/errors');
        const track = await models.Track.findById(trackId);

        if (!track) {
            throw new ValidationError('Track was not found');
        }

        if (track.chartType === 'measurement') {
            const { measurementType, value, date, color, colorId } = data;
            const parsedDate = date ? new Date(date) : new Date();
            if (color !== undefined) {
                if (typeof color !== 'string' || !color.trim()) {
                    throw new ValidationError('Chart color must be a non-empty string');
                }
                const trackedDatas = await models.TrackedData.find({
                    trackId,
                    type: measurementType,
                    colorId: { $ne: null },
                }).sort({ date: -1 });
                const linkedColorIds = trackedDatas.map((measurement) => measurement.colorId);
                if (colorId && !linkedColorIds.some((linkedColorId) => linkedColorId.toString() === colorId)) {
                    throw new ValidationError('Measurement color was not found');
                }
                const savedColorId = linkedColorIds[0];
                if (!savedColorId) {
                    throw new ValidationError('Measurement color was not found');
                }
                const updateResult = await models.TrackColor.updateMany(
                    { _id: { $in: linkedColorIds } },
                    { $set: { color } },
                );
                if (!updateResult.modifiedCount && !updateResult.matchedCount) {
                    throw new ValidationError('Measurement color was not found');
                }
                return { status: 'success', colorId: savedColorId.toString() };
            }
            if (
                typeof measurementType !== 'string' ||
                !Number.isFinite(value) ||
                value < 0 ||
                Number.isNaN(parsedDate.getTime())
            ) {
                throw new ValidationError('Measurement type, value and date must be valid');
            }

            let savedColorId = colorId || null;
            if (!savedColorId) {
                const savedColor = await new models.TrackColor({ color: '#2563eb' }).save();
                savedColorId = savedColor._id;
            }
            await new models.TrackedData({
                trackId,
                value,
                type: measurementType,
                date: parsedDate,
                colorId: savedColorId,
            }).save();
            return { status: 'success' };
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
