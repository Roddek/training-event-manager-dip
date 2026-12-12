jest.mock('../../../api/dashboard/GetDashboard', () => ({
    getDashboard: jest.fn().mockResolvedValue({ charts: [] }),
}));

const { getDashboard } = require('../../../api/dashboard/GetDashboard');
const RemoveDashboardChart = require('../../../api/dashboard/RemoveDashboardChart');

test('removes a chart entry, compacts order, and emits the dashboard', async () => {
    const bulkWrite = jest.fn().mockResolvedValue();
    const io = { emit: jest.fn() };
    const models = {
        RemoteDashboardChart: {
            deleteOne: jest.fn().mockResolvedValue(),
            find: jest.fn().mockReturnValue({
                sort: jest.fn().mockReturnValue({
                    lean: jest.fn().mockResolvedValue([
                        { _id: 'entry-2', trackId: 'keep', order: 1 },
                    ]),
                }),
            }),
            bulkWrite,
        },
    };

    await expect(RemoveDashboardChart({ models })({
        params: { trackId: 'remove' },
        req: { app: { get: jest.fn().mockReturnValue(io) } },
    })).resolves.toEqual({ charts: [] });
    expect(models.RemoteDashboardChart.deleteOne).toHaveBeenCalledWith({ trackId: 'remove' });
    expect(bulkWrite).toHaveBeenCalledWith([{
        updateOne: {
            filter: { _id: 'entry-2' },
            update: { $set: { order: 0 } },
        },
    }]);
    expect(getDashboard).toHaveBeenCalledWith({ models });
    expect(io.emit).toHaveBeenCalledWith('dashboard:updated', { charts: [] });
});
