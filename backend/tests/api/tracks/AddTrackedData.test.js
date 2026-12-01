jest.mock('../../../api/dashboard/GetDashboard', () => ({
    getDashboard: jest.fn().mockResolvedValue({ charts: [] }),
}));

const AddTrackedData = require('../../../api/tracks/AddTrackedData');

describe('AddTrackedData', () => {
    function createModels(overrides = {}) {
        const track = { _id: 'track-1' };
        const savedColor = { _id: 'color-1' };
        const savedMeasurement = { _id: { toString: () => 'measurement-1' } };

        return {
            Track: { findById: jest.fn().mockResolvedValue(track) },
            TrackColor: jest.fn().mockImplementation(() => ({
                save: jest.fn().mockResolvedValue(savedColor),
            })),
            TrackedData: jest.fn().mockImplementation(() => ({
                save: jest.fn().mockResolvedValue(savedMeasurement),
            })),
            ...overrides,
        };
    }

    test('saves a valid measurement and creates its color when needed', async () => {
        const models = createModels();
        const result = await AddTrackedData({ models })({
            params: { trackId: 'track-1' },
            data: {
                type: 'weight',
                value: 82.5,
                date: '2026-01-02T00:00:00.000Z',
                color: '#2563eb',
            },
        });

        expect(models.TrackColor).toHaveBeenCalledWith({ color: '#2563eb' });
        expect(models.TrackedData).toHaveBeenCalledWith(expect.objectContaining({
            trackId: 'track-1',
            type: 'weight',
            value: 82.5,
            colorId: 'color-1',
        }));
        expect(result).toEqual({ status: 'success', id: 'measurement-1' });
    });

    test('rejects invalid measurements before saving', async () => {
        const models = createModels();
        const addTrackedData = AddTrackedData({ models });

        await expect(addTrackedData({
            params: { trackId: 'track-1' },
            data: { type: 'unknown', value: -1, date: 'not-a-date' },
        })).rejects.toMatchObject({
            message: 'Tracked data type, value and date must be valid',
            statusCode: 400,
        });

        expect(models.TrackedData).not.toHaveBeenCalled();
        expect(models.TrackColor).not.toHaveBeenCalled();
    });

    test('rejects measurements for an unknown track', async () => {
        const models = createModels({
            Track: { findById: jest.fn().mockResolvedValue(null) },
        });

        await expect(AddTrackedData({ models })({
            params: { trackId: 'missing' },
            data: { type: 'weight', value: 80 },
        })).rejects.toMatchObject({
            message: 'Track was not found',
            statusCode: 400,
        });
    });

    test('uses the default color and emits dashboard updates when requested', async () => {
        const models = createModels();
        const io = { emit: jest.fn() };
        const req = { app: { get: jest.fn().mockReturnValue(io) } };

        await AddTrackedData({ models })({
            params: { trackId: 'track-1' },
            data: { type: 'weight', value: 80 },
            req,
        });

        expect(models.TrackColor).toHaveBeenCalledWith({ color: '#2563eb' });
        expect(io.emit).toHaveBeenCalledWith('dashboard:updated', expect.anything());
    });
});
