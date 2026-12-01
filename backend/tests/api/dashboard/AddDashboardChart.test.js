jest.mock('../../../api/dashboard/GetDashboard', () => ({
    ensureDashboard: jest.fn(),
    getDashboard: jest.fn(),
}));

const { ensureDashboard, getDashboard } = require('../../../api/dashboard/GetDashboard');
const AddDashboardChart = require('../../../api/dashboard/AddDashboardChart');

function request() {
    const io = { emit: jest.fn() };
    return { app: { get: jest.fn().mockReturnValue(io) }, io };
}

describe('AddDashboardChart', () => {
    beforeEach(() => {
        ensureDashboard.mockReset();
        getDashboard.mockResolvedValue({ charts: [] });
    });

    test('adds a track, saves, and emits the dashboard', async () => {
        const dashboard = { charts: [], save: jest.fn().mockResolvedValue() };
        const models = { Track: { findById: jest.fn().mockResolvedValue({ _id: 'track-1' }) } };
        const req = request();
        ensureDashboard.mockResolvedValue(dashboard);

        await expect(AddDashboardChart({ models })({
            data: { trackId: 'track-1' },
            req,
        })).resolves.toEqual({ charts: [] });
        expect(dashboard.charts).toEqual([{ trackId: 'track-1', order: 0 }]);
        expect(dashboard.save).toHaveBeenCalled();
        expect(req.io.emit).toHaveBeenCalledWith('dashboard:updated', { charts: [] });
    });

    test('does not duplicate an existing track', async () => {
        const entry = { trackId: { toString: () => 'track-1' }, order: 0 };
        const dashboard = { charts: [entry], save: jest.fn() };
        ensureDashboard.mockResolvedValue(dashboard);
        const models = { Track: { findById: jest.fn().mockResolvedValue({ _id: 'track-1' }) } };

        await AddDashboardChart({ models })({ data: { trackId: 'track-1' }, req: request() });
        expect(dashboard.charts).toEqual([entry]);
        expect(dashboard.save).not.toHaveBeenCalled();
    });

    test('rejects a missing chart', async () => {
        const models = { Track: { findById: jest.fn().mockResolvedValue(null) } };
        await expect(AddDashboardChart({ models })({
            data: { trackId: 'missing' },
            req: request(),
        })).rejects.toMatchObject({ message: 'Chart not found', statusCode: 404 });
    });
});
