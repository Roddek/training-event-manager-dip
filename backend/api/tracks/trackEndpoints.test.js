const AddTrack = require('./AddTrack');
const DeleteTrack = require('./DeleteTrack');
const DeleteTrackedData = require('./DeleteTrackedData');
const EditTrack = require('./EditTrack');

function modelConstructor(savedId = 'id-1') {
    return jest.fn().mockImplementation((values) => ({
        ...values,
        _id: { toString: () => savedId },
        save: jest.fn().mockResolvedValue(),
    }));
}

describe('track endpoints', () => {
    test('creates supported track types and rejects unsupported types', async () => {
        const models = { Track: modelConstructor() };

        await expect(AddTrack({ models })({ data: { chartType: 'muscle' } }))
            .resolves.toEqual({ status: 'success', id: 'id-1' });
        await expect(AddTrack({ models })({ data: { chartType: 'invalid' } }))
            .rejects.toMatchObject({ message: 'Unsupported track chart type', statusCode: 400 });
    });

    test('updates a muscle track only once with a valid start date', async () => {
        const track = { chartType: 'muscle', initialLBM: null, startDate: null, save: jest.fn() };
        const models = { Track: { findById: jest.fn().mockResolvedValue(track) } };

        await expect(EditTrack({ models })({
            params: { trackId: 'track-1' },
            data: { initialLBM: 62, startDate: '2026-01-01' },
        })).resolves.toEqual({ status: 'success' });
        expect(track.initialLBM).toBe(62);
        expect(track.startDate).toEqual(new Date('2026-01-01'));

        track.initialLBM = 62;
        await expect(EditTrack({ models })({
            params: { trackId: 'track-1' },
            data: { initialLBM: 63 },
        })).rejects.toMatchObject({ message: 'Initial LBM can only be set once' });
    });

    test('adds measurement data to a measurement track', async () => {
        const track = { chartType: 'measurement', save: jest.fn() };
        const models = {
            Track: { findById: jest.fn().mockResolvedValue(track) },
            TrackColor: jest.fn().mockImplementation((values) => ({
                ...values,
                _id: 'color-1',
                save: jest.fn().mockResolvedValue({ _id: 'color-1' }),
            })),
            TrackedData: modelConstructor('measurement-1'),
        };

        await expect(EditTrack({ models })({
            params: { trackId: 'track-1' },
            data: { measurementType: 'weight', value: 80, date: '2026-01-02' },
        })).resolves.toEqual({ status: 'success' });
        expect(models.TrackedData).toHaveBeenCalledWith(expect.objectContaining({
            trackId: 'track-1',
            type: 'weight',
            value: 80,
            colorId: 'color-1',
        }));
    });

    test('deletes a track and its tracked data', async () => {
        const dashboard = {
            charts: [{ trackId: { toString: () => 'other' }, order: 4 }],
            save: jest.fn(),
        };
        const models = {
            Track: { findByIdAndDelete: jest.fn().mockResolvedValue() },
            TrackedData: { deleteMany: jest.fn().mockResolvedValue() },
            RemoteDashboard: { findOne: jest.fn().mockResolvedValue(dashboard) },
        };

        await expect(DeleteTrack({ models })({
            params: { trackId: 'track-1' },
        })).resolves.toEqual({ status: 'success' });
        expect(models.Track.findByIdAndDelete).toHaveBeenCalledWith('track-1');
        expect(models.TrackedData.deleteMany).toHaveBeenCalledWith({ trackId: 'track-1' });
        expect(dashboard.save).toHaveBeenCalled();
    });

    test('deletes one tracked measurement by track and measurement id', async () => {
        const models = {
            TrackedData: {
                findOneAndDelete: jest.fn().mockResolvedValue(),
            },
        };

        await expect(DeleteTrackedData({ models })({
            params: { trackId: 'track-1', trackedDataId: 'data-1' },
        })).resolves.toEqual({ status: 'success' });
        expect(models.TrackedData.findOneAndDelete).toHaveBeenCalledWith({
            _id: 'data-1',
            trackId: 'track-1',
        });
    });
});
