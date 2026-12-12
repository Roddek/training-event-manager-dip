const AddTrack = require('../../../api/tracks/AddTrack');

describe('AddTrack', () => {
    test.each(['bar', 'pie', 'muscle', 'fat', 'measurement'])(
        'creates a %s track',
        async (chartType) => {
            const save = jest.fn().mockResolvedValue();
            const Track = jest.fn().mockImplementation((values) => ({
                ...values,
                _id: { toString: () => 'track-1' },
                save,
            }));

            await expect(AddTrack({ models: { Track } })({ data: { chartType } }))
                .resolves.toEqual({ status: 'success', id: 'track-1' });
            expect(Track).toHaveBeenCalledWith(expect.objectContaining({
                chartType,
                startDate: expect.any(Date),
            }));
            expect(save).toHaveBeenCalled();
        },
    );

    test('rejects unsupported chart types', async () => {
        await expect(AddTrack({ models: { Track: jest.fn() } })({
            data: { chartType: 'invalid' },
        })).rejects.toMatchObject({
            message: 'Unsupported track chart type',
            statusCode: 400,
        });
    });

    test('stores the initial body-fat percentage and validates it', async () => {
        const save = jest.fn().mockResolvedValue();
        const Track = jest.fn().mockImplementation((values) => ({
            ...values,
            _id: { toString: () => 'track-1' },
            save,
        }));

        await AddTrack({ models: { Track } })({
            data: { chartType: 'fat', initialBodyFatPct: 24.5 },
        });
        expect(Track).toHaveBeenCalledWith(expect.objectContaining({
            chartType: 'fat',
            initialBodyFatPct: 24.5,
        }));

        await expect(AddTrack({ models: { Track } })({
            data: { chartType: 'muscle', initialBodyFatPct: 100 },
        })).rejects.toMatchObject({
            message: 'Initial body-fat percentage must be a valid percentage below 100',
        });
    });

    test('stores a shared initial weight and rejects it on non-body-composition charts', async () => {
        const Track = jest.fn().mockImplementation((values) => ({
            ...values,
            _id: { toString: () => 'track-1' },
            save: jest.fn().mockResolvedValue(),
        }));

        await AddTrack({ models: { Track } })({
            data: { chartType: 'fat', initialWeight: 74.5 },
        });
        expect(Track).toHaveBeenCalledWith(expect.objectContaining({
            chartType: 'fat',
            initialWeight: 74.5,
        }));
        await AddTrack({ models: { Track } })({
            data: { chartType: 'muscle', initialWeight: 80 },
        });
        expect(Track).toHaveBeenLastCalledWith(expect.objectContaining({
            chartType: 'muscle',
            initialWeight: 80,
        }));

        await expect(AddTrack({ models: { Track } })({
            data: { chartType: 'muscle', initialWeight: 0 },
        })).rejects.toMatchObject({
            message: 'Initial weight must be a positive value for a body-composition track',
        });
        await expect(AddTrack({ models: { Track } })({
            data: { chartType: 'measurement', initialWeight: 74.5 },
        })).rejects.toMatchObject({
            message: 'Initial weight must be a positive value for a body-composition track',
        });
    });
});
