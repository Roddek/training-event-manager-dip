jest.mock('../../../api/dashboard/GetDashboard', () => ({
    getDashboard: jest.fn().mockResolvedValue({ charts: [] }),
}));

const { getDashboard } = require('../../../api/dashboard/GetDashboard');
const AddDashboardChart = require('../../../api/dashboard/AddDashboardChart');

function request() {
    const io = { emit: jest.fn() };
    return { app: { get: jest.fn().mockReturnValue(io) }, io };
}

function chartModel(existing = null, charts = []) {
    return {
        findOne: jest.fn().mockResolvedValue(existing),
        find: jest.fn().mockReturnValue({
            sort: jest.fn().mockReturnValue({ lean: jest.fn().mockResolvedValue(charts) }),
        }),
        create: jest.fn().mockResolvedValue(),
    };
}

describe('AddDashboardChart', () => {
    beforeEach(() => getDashboard.mockClear());

    test('creates a chart entry, returns and emits the dashboard', async () => {
        const RemoteDashboardChart = chartModel();
        const models = {
            Track: { findById: jest.fn().mockResolvedValue({ _id: 'track-1' }) },
            RemoteDashboardChart,
        };
        const req = request();

        await expect(AddDashboardChart({ models })({
            data: { trackId: 'track-1' },
            req,
        })).resolves.toEqual({ charts: [] });
        expect(RemoteDashboardChart.create).toHaveBeenCalledWith({ trackId: 'track-1', order: 0 });
        expect(getDashboard).toHaveBeenCalledWith({ models });
        expect(req.io.emit).toHaveBeenCalledWith('dashboard:updated', { charts: [] });
    });

    test('does not duplicate an existing track', async () => {
        const RemoteDashboardChart = chartModel({ trackId: 'track-1', order: 0 });
        const models = {
            Track: { findById: jest.fn().mockResolvedValue({ _id: 'track-1' }) },
            RemoteDashboardChart,
        };
        await AddDashboardChart({ models })({ data: { trackId: 'track-1' }, req: request() });
        expect(RemoteDashboardChart.create).not.toHaveBeenCalled();
    });

    test('rejects a missing chart', async () => {
        const models = { Track: { findById: jest.fn().mockResolvedValue(null) } };
        await expect(AddDashboardChart({ models })({
            data: { trackId: 'missing' },
            req: request(),
        })).rejects.toMatchObject({ message: 'Chart not found', statusCode: 404 });
    });
});
