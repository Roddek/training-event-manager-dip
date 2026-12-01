jest.mock('../../../api/dashboard/GetDashboard', () => ({
    getDashboard: jest.fn().mockResolvedValue({ charts: [] }),
}));

const DeleteTrack = require('../../../api/tracks/DeleteTrack');
const { getDashboard } = require('../../../api/dashboard/GetDashboard');

describe('DeleteTrack', () => {
    test('deletes the track, measurements, and dashboard entry', async () => {
        const dashboard = {
            charts: [
                { trackId: { toString: () => 'track-1' }, order: 2 },
                { trackId: { toString: () => 'track-2' }, order: 4 },
            ],
            save: jest.fn().mockResolvedValue(),
        };
        const models = {
            Track: { findByIdAndDelete: jest.fn().mockResolvedValue() },
            TrackedData: { deleteMany: jest.fn().mockResolvedValue() },
            RemoteDashboard: { findOne: jest.fn().mockResolvedValue(dashboard) },
        };

        await expect(DeleteTrack({ models })({ params: { trackId: 'track-1' } }))
            .resolves.toEqual({ status: 'success' });
        expect(models.Track.findByIdAndDelete).toHaveBeenCalledWith('track-1');
        expect(models.TrackedData.deleteMany).toHaveBeenCalledWith({ trackId: 'track-1' });
        expect(dashboard.charts[0].order).toBe(0);
        expect(dashboard.save).toHaveBeenCalled();
    });

    test('does not require a dashboard model or dashboard document', async () => {
        const models = {
            Track: { findByIdAndDelete: jest.fn().mockResolvedValue() },
            TrackedData: { deleteMany: jest.fn().mockResolvedValue() },
        };

        await expect(DeleteTrack({ models })({ params: { trackId: 'track-1' } }))
            .resolves.toEqual({ status: 'success' });

        const noDashboard = {
            Track: { findByIdAndDelete: jest.fn().mockResolvedValue() },
            TrackedData: { deleteMany: jest.fn().mockResolvedValue() },
            RemoteDashboard: { findOne: jest.fn().mockResolvedValue(null) },
        };
        await expect(DeleteTrack({ models: noDashboard })({ params: { trackId: 'track-1' } }))
            .resolves.toEqual({ status: 'success' });
    });

    test('emits the refreshed dashboard when a socket is available', async () => {
        const dashboard = {
            charts: [],
            save: jest.fn().mockResolvedValue(),
        };
        const io = { emit: jest.fn() };
        const models = {
            Track: { findByIdAndDelete: jest.fn().mockResolvedValue() },
            TrackedData: { deleteMany: jest.fn().mockResolvedValue() },
            RemoteDashboard: { findOne: jest.fn().mockResolvedValue(dashboard) },
        };

        await DeleteTrack({ models })({
            params: { trackId: 'track-1' },
            req: { app: { get: jest.fn().mockReturnValue(io) } },
        });

        expect(getDashboard).toHaveBeenCalledWith({ models });
        expect(io.emit).toHaveBeenCalledWith('dashboard:updated', { charts: [] });
    });
});
