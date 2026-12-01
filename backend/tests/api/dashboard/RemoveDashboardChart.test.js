jest.mock('../../../api/dashboard/GetDashboard', () => ({
    ensureDashboard: jest.fn(),
    getDashboard: jest.fn(),
}));

const { ensureDashboard, getDashboard } = require('../../../api/dashboard/GetDashboard');
const RemoveDashboardChart = require('../../../api/dashboard/RemoveDashboardChart');

test('RemoveDashboardChart removes and reindexes charts', async () => {
    const dashboard = {
        charts: [
            { trackId: { toString: () => 'remove' }, order: 0 },
            { trackId: { toString: () => 'keep' }, order: 1 },
        ],
        save: jest.fn().mockResolvedValue(),
    };
    ensureDashboard.mockResolvedValue(dashboard);
    getDashboard.mockResolvedValue({ charts: [] });
    const io = { emit: jest.fn() };
    const req = { app: { get: jest.fn().mockReturnValue(io) } };

    await expect(RemoveDashboardChart({ models: {} })({
        params: { trackId: 'remove' },
        req,
    })).resolves.toEqual({ charts: [] });
    expect(dashboard.charts[0].trackId.toString()).toBe('keep');
    expect(dashboard.charts[0].order).toBe(0);
    expect(dashboard.save).toHaveBeenCalled();
    expect(io.emit).toHaveBeenCalledWith('dashboard:updated', { charts: [] });
});
