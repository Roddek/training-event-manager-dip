jest.mock('./GetDashboard', () => ({
    ensureDashboard: jest.fn(),
    getDashboard: jest.fn(),
}));

const { ensureDashboard, getDashboard } = require('./GetDashboard');
const AddDashboardChart = require('./AddDashboardChart');
const RemoveDashboardChart = require('./RemoveDashboardChart');
const UpdateDashboardOrder = require('./UpdateDashboardOrder');

function request() {
    const io = { emit: jest.fn() };
    return {
        app: {
            get: jest.fn().mockReturnValue(io),
        },
        io,
    };
}

describe('dashboard mutation endpoints', () => {
    beforeEach(() => {
        ensureDashboard.mockReset();
        getDashboard.mockReset();
        getDashboard.mockResolvedValue({ charts: [] });
    });

    test('adds a track once and emits the updated dashboard', async () => {
        const dashboard = { charts: [], save: jest.fn().mockResolvedValue() };
        const models = {
            Track: { findById: jest.fn().mockResolvedValue({ _id: 'track-1' }) },
        };
        ensureDashboard.mockResolvedValue(dashboard);
        const req = request();

        await expect(AddDashboardChart({ models })({
            data: { trackId: 'track-1' },
            req,
        })).resolves.toEqual({ charts: [] });
        expect(dashboard.charts).toEqual([{ trackId: 'track-1', order: 0 }]);
        expect(dashboard.save).toHaveBeenCalled();
        expect(req.io.emit).toHaveBeenCalledWith('dashboard:updated', { charts: [] });
    });

    test('rejects adding a missing track', async () => {
        const models = { Track: { findById: jest.fn().mockResolvedValue(null) } };

        await expect(AddDashboardChart({ models })({
            data: { trackId: 'missing' },
            req: request(),
        })).rejects.toMatchObject({ message: 'Chart not found', statusCode: 404 });
    });

    test('removes a chart and reindexes remaining charts', async () => {
        const dashboard = {
            charts: [
                { trackId: { toString: () => 'remove' }, order: 0 },
                { trackId: { toString: () => 'keep' }, order: 1 },
            ],
            save: jest.fn().mockResolvedValue(),
        };
        ensureDashboard.mockResolvedValue(dashboard);
        const req = request();

        await RemoveDashboardChart({ models: {} })({
            params: { trackId: 'remove' },
            req,
        });

        expect(dashboard.charts).toEqual([
            { trackId: { toString: expect.any(Function) }, order: 0 },
        ]);
        expect(dashboard.save).toHaveBeenCalled();
    });

    test('updates dashboard order and rejects incomplete identifiers', async () => {
        const dashboard = {
            charts: [
                { trackId: { toString: () => 'first' }, order: 0 },
                { trackId: { toString: () => 'second' }, order: 1 },
            ],
            save: jest.fn().mockResolvedValue(),
        };
        ensureDashboard.mockResolvedValue(dashboard);
        const req = request();

        await expect(UpdateDashboardOrder({ models: {} })({
            data: { trackIds: ['second', 'first'] },
            req,
        })).resolves.toEqual({ charts: [] });
        expect(dashboard.charts).toEqual([
            { trackId: 'second', order: 0 },
            { trackId: 'first', order: 1 },
        ]);
        await expect(UpdateDashboardOrder({ models: {} })({
            data: { trackIds: ['second'] },
            req,
        })).rejects.toMatchObject({
            message: 'trackIds must contain exactly the selected charts',
            statusCode: 400,
        });
    });
});
