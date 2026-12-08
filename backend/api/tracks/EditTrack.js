const { TRACKED_DATA_TYPES } = require('../../models/TrackedData');
const getOrCreateTrackDataSeries = require('../dashboard/utils/getOrCreateTrackDataSeries');
const publishDashboardUpdate = require('../dashboard/utils/publishDashboardUpdate');

function EditTrack({ models }) {
    return async function editTrack({ params: { trackId }, data, req }) {
        const { ValidationError } = require('../../common/errors');
        const track = await models.Track.findById(trackId);

        if (!track) {
            throw new ValidationError('Track was not found');
        }

        if (track.chartType === 'measurement') {
            const { measurementType, value, date, color } = data;
            const parsedDate = date ? new Date(date) : new Date();
            if (color !== undefined) {
                if (
                    !TRACKED_DATA_TYPES.includes(measurementType) ||
                    typeof color !== 'string' ||
                    !color.trim()
                ) {
                    throw new ValidationError('Chart color must be a non-empty string');
                }
                await models.TrackDataSeries.findOneAndUpdate(
                    { trackId, type: measurementType },
                    { $set: { trackId, type: measurementType, color } },
                    { upsert: true, returnDocument: 'after' },
                );
                await publishDashboardUpdate(req, models);
                return { status: 'success' };
            }
            if (
                !TRACKED_DATA_TYPES.includes(measurementType) ||
                !Number.isFinite(value) ||
                value < 0 ||
                Number.isNaN(parsedDate.getTime())
            ) {
                throw new ValidationError('Measurement type, value and date must be valid');
            }

            const series = await getOrCreateTrackDataSeries(models, trackId, measurementType);
            await new models.TrackedData({
                seriesId: series._id,
                value,
                date: parsedDate,
            }).save();
            await publishDashboardUpdate(req, models);
            return { status: 'success' };
        }

        if (track.chartType === 'fat' && data.initialWeight !== undefined) {
            const { initialWeight, initialBodyFatPct, startDate } = data;
            const hasInitialWeight =
                track.initialWeight !== null && track.initialWeight !== undefined;
            if (
                initialBodyFatPct !== undefined &&
                (!Number.isFinite(initialBodyFatPct) ||
                    initialBodyFatPct < 0 ||
                    initialBodyFatPct >= 100)
            ) {
                throw new ValidationError('Initial body-fat percentage must be a valid percentage below 100');
            }
            if (
                initialBodyFatPct !== undefined &&
                track.initialBodyFatPct !== null &&
                track.initialBodyFatPct !== undefined &&
                initialBodyFatPct !== track.initialBodyFatPct
            ) {
                throw new ValidationError('Initial body-fat percentage can only be set once');
            }
            if (hasInitialWeight && initialWeight !== track.initialWeight) {
                throw new ValidationError('Initial body weight can only be set once');
            }
            if (!hasInitialWeight && (!Number.isFinite(initialWeight) || initialWeight <= 0)) {
                throw new ValidationError('Initial body weight must be greater than zero');
            }

            if (!hasInitialWeight) {
                const parsedStartDate = startDate ? new Date(startDate) : new Date();
                if (Number.isNaN(parsedStartDate.getTime())) {
                    throw new ValidationError('Start date must be a valid date');
                }
                track.initialWeight = initialWeight;
                track.startDate = parsedStartDate;
            }
            if (
                initialBodyFatPct !== undefined &&
                (track.initialBodyFatPct === null || track.initialBodyFatPct === undefined)
            ) {
                track.initialBodyFatPct = initialBodyFatPct;
            }
            await track.save();
            await publishDashboardUpdate(req, models);
            return { status: 'success' };
        }

        if (track.chartType !== 'muscle') {
            throw new ValidationError('Only muscle tracks can be updated');
        }

        const { initialWeight, initialBodyFatPct, startDate } = data;
        if (
            initialBodyFatPct !== undefined &&
            (!Number.isFinite(initialBodyFatPct) ||
                initialBodyFatPct < 0 ||
                initialBodyFatPct >= 100)
        ) {
            throw new ValidationError('Initial body-fat percentage must be a valid percentage below 100');
        }
        if (
            initialBodyFatPct !== undefined &&
            track.initialBodyFatPct !== null &&
            track.initialBodyFatPct !== undefined &&
            initialBodyFatPct !== track.initialBodyFatPct
        ) {
            throw new ValidationError('Initial body-fat percentage can only be set once');
        }
        if (
            initialWeight !== undefined &&
            (track.initialWeight !== null && track.initialWeight !== undefined
                ? initialWeight !== track.initialWeight
                : false)
        ) {
            throw new ValidationError('Initial weight can only be set once');
        }
        if (
            !Number.isFinite(track.initialWeight) &&
            initialWeight !== undefined &&
            (!Number.isFinite(initialWeight) || initialWeight <= 0)
        ) {
            throw new ValidationError('Initial weight must be greater than zero');
        }

        if (
            initialWeight !== undefined &&
            (track.initialWeight === null || track.initialWeight === undefined)
        ) {
            const parsedStartDate = startDate ? new Date(startDate) : new Date();
            if (Number.isNaN(parsedStartDate.getTime())) {
                throw new ValidationError('Start date must be a valid date');
            }
            track.initialWeight = initialWeight;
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
        if (
            initialBodyFatPct !== undefined &&
            (track.initialBodyFatPct === null || track.initialBodyFatPct === undefined)
        ) {
            track.initialBodyFatPct = initialBodyFatPct;
        }
        await track.save();

        await publishDashboardUpdate(req, models);
        return { status: 'success' };
    };
}

module.exports = EditTrack;
