jest.mock('../../../api/dashboard/GetDashboard', () => ({
    getDashboard: jest.fn().mockResolvedValue({ charts: [] }),
}));

const DeleteTrack = require('../../../api/tracks/DeleteTrack');
const { getDashboard } = require('../../../api/dashboard/GetDashboard');

function createModels(chartEntries = []) {
    return {
        Track: { findByIdAndDelete: jest.fn().mockResolvedValue() },
        TrackDataSeries: {
            find: jest.fn().mockReturnValue({
                select: jest.fn().mockReturnValue({
                    lean: jest.fn().mockResolvedValue([{ _id: 'series-1' }]),
                }),
            }),
            deleteMany: jest.fn().mockResolvedValue(),
        },
        TrackedData: { deleteMany: jest.fn().mockResolvedValue() },
        RemoteDashboardChart: {
            deleteOne: jest.fn().mockResolvedValue(),
            find: jest.fn().mockReturnValue({
                sort: jest.fn().mockReturnValue({ lean: jest.fn().mockResolvedValue(chartEntries) }),
            }),
            bulkWrite: jest.fn().mockResolvedValue(),
        },
    };
}

describe('DeleteTrack', () => {
    beforeEach(() => getDashboard.mockClear());

    test('deletes the track, its series and data, and its dashboard entry', async () => {
        const models = createModels([
            { _id: 'entry-2', trackId: 'track-2', order: 2 },
        ]);

        await expect(DeleteTrack({ models })({ params: { trackId: 'track-1' } }))
            .resolves.toEqual({ status: 'success' });
        expect(models.Track.findByIdAndDelete).toHaveBeenCalledWith('track-1');
        expect(models.TrackedData.deleteMany).toHaveBeenCalledWith({
            seriesId: { $in: ['series-1'] },
        });
        expect(models.TrackDataSeries.deleteMany).toHaveBeenCalledWith({ trackId: 'track-1' });
        expect(models.RemoteDashboardChart.deleteOne).toHaveBeenCalledWith({ trackId: 'track-1' });
        expect(models.RemoteDashboardChart.bulkWrite).toHaveBeenCalledWith([
            {
                updateOne: {
                    filter: { _id: 'entry-2' },
                    update: { $set: { order: 0 } },
                },
            },
        ]);
    });

    test('emits the refreshed dashboard when a socket is available', async () => {
        const models = createModels();
        const io = { emit: jest.fn() };

        await DeleteTrack({ models })({
            params: { trackId: 'track-1' },
            req: { app: { get: jest.fn().mockReturnValue(io) } },
        });

        expect(getDashboard).toHaveBeenCalledWith({ models });
        expect(io.emit).toHaveBeenCalledWith('dashboard:updated', { charts: [] });
    });
});
