const EditTrack = require('../../../api/tracks/EditTrack');

function trackModel(track) {
    return { Track: { findById: jest.fn().mockResolvedValue(track) } };
}

describe('EditTrack', () => {
    test('rejects missing tracks and non-muscle non-measurement tracks', async () => {
        await expect(EditTrack({ models: trackModel(null) })({
            params: { trackId: 'missing' },
            data: {},
        })).rejects.toMatchObject({ message: 'Track was not found' });

        await expect(EditTrack({ models: trackModel({ chartType: 'fat' }) })({
            params: { trackId: 'track-1' },
            data: {},
        })).rejects.toMatchObject({ message: 'Only muscle tracks can be updated' });
    });

    test('sets initial LBM and start date, and supports a missing initial date', async () => {
        const firstTrack = {
            chartType: 'muscle',
            initialLBM: null,
            startDate: null,
            save: jest.fn().mockResolvedValue(),
        };
        await expect(EditTrack({ models: trackModel(firstTrack) })({
            params: { trackId: 'track-1' },
            data: { initialLBM: 62, startDate: '2026-01-01' },
        })).resolves.toEqual({ status: 'success' });
        expect(firstTrack.initialLBM).toBe(62);
        expect(firstTrack.startDate).toEqual(new Date('2026-01-01'));

        const secondTrack = {
            chartType: 'muscle',
            initialLBM: null,
            startDate: null,
            save: jest.fn().mockResolvedValue(),
        };
        await EditTrack({ models: trackModel(secondTrack) })({
            params: { trackId: 'track-2' },
            data: { initialLBM: 63 },
        });
        expect(secondTrack.startDate).toEqual(expect.any(Date));
    });

    test('validates one-time LBM and start-date updates', async () => {
        const existing = {
            chartType: 'muscle',
            initialLBM: 62,
            startDate: null,
            save: jest.fn(),
        };
        await expect(EditTrack({ models: trackModel(existing) })({
            params: { trackId: 'track-1' },
            data: { initialLBM: 63 },
        })).rejects.toMatchObject({ message: 'Initial LBM can only be set once' });

        const invalidInitial = { chartType: 'muscle', initialLBM: null, startDate: null };
        await expect(EditTrack({ models: trackModel(invalidInitial) })({
            params: { trackId: 'track-1' },
            data: { initialLBM: 0 },
        })).rejects.toMatchObject({ message: 'Initial LBM can only be set once' });

        const invalidDate = { chartType: 'muscle', initialLBM: null, startDate: null };
        await expect(EditTrack({ models: trackModel(invalidDate) })({
            params: { trackId: 'track-1' },
            data: { initialLBM: 62, startDate: 'invalid' },
        })).rejects.toMatchObject({ message: 'Start date must be a valid date' });

        const dateOnly = { chartType: 'muscle', initialLBM: 62, startDate: null, save: jest.fn() };
        await expect(EditTrack({ models: trackModel(dateOnly) })({
            params: { trackId: 'track-1' },
            data: { startDate: '2026-02-01' },
        })).resolves.toEqual({ status: 'success' });
        expect(dateOnly.startDate).toEqual(new Date('2026-02-01'));
    });

    test('adds measurement data with a supplied or generated color', async () => {
        const save = jest.fn().mockResolvedValue();
        const trackedData = jest.fn().mockImplementation((values) => ({ ...values, save }));
        const color = jest.fn().mockImplementation((values) => ({
            ...values,
            _id: 'color-1',
            save: jest.fn().mockResolvedValue({ _id: 'color-1' }),
        }));
        const models = {
            ...trackModel({ chartType: 'measurement' }),
            TrackColor: color,
            TrackedData: trackedData,
        };

        await expect(EditTrack({ models })({
            params: { trackId: 'track-1' },
            data: { measurementType: 'weight', value: 80, date: '2026-01-02' },
        })).resolves.toEqual({ status: 'success' });
        expect(color).toHaveBeenCalledWith({ color: '#2563eb' });

        await EditTrack({ models })({
            params: { trackId: 'track-1' },
            data: { measurementType: 'weight', value: 81, colorId: 'color-2' },
        });
        expect(trackedData).toHaveBeenLastCalledWith(expect.objectContaining({
            colorId: 'color-2',
        }));
        expect(save).toHaveBeenCalled();
    });

    test('validates measurement input and updates linked measurement colors', async () => {
        const updateMany = jest.fn().mockResolvedValue({ modifiedCount: 1, matchedCount: 1 });
        const linked = [{ colorId: { toString: () => 'color-1' } }];
        const models = {
            ...trackModel({ chartType: 'measurement' }),
            TrackedData: {
                find: jest.fn().mockReturnValue({
                    sort: jest.fn().mockResolvedValue(linked),
                }),
            },
            TrackColor: { updateMany },
        };

        await expect(EditTrack({ models })({
            params: { trackId: 'track-1' },
            data: { measurementType: 'weight', value: -1 },
        })).rejects.toMatchObject({
            message: 'Measurement type, value and date must be valid',
        });
        await expect(EditTrack({ models })({
            params: { trackId: 'track-1' },
            data: { measurementType: 'weight', value: 1, date: 'invalid' },
        })).rejects.toMatchObject({
            message: 'Measurement type, value and date must be valid',
        });
        await expect(EditTrack({ models })({
            params: { trackId: 'track-1' },
            data: { measurementType: 'weight', color: '' },
        })).rejects.toMatchObject({ message: 'Chart color must be a non-empty string' });
        await expect(EditTrack({ models })({
            params: { trackId: 'track-1' },
            data: { measurementType: 'weight', color: '#fff', colorId: 'other' },
        })).rejects.toMatchObject({ message: 'Measurement color was not found' });

        await expect(EditTrack({ models })({
            params: { trackId: 'track-1' },
            data: { measurementType: 'weight', color: '#fff', colorId: 'color-1' },
        })).resolves.toEqual({ status: 'success', colorId: 'color-1' });
        expect(updateMany).toHaveBeenCalledWith(
            { _id: { $in: linked.map((item) => item.colorId) } },
            { $set: { color: '#fff' } },
        );
    });
});
