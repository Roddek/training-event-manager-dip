jest.mock('../../../api/dashboard/GetDashboard', () => ({
    ensureDashboard: jest.fn(),
    getDashboard: jest.fn(),
}));

const { ensureDashboard, getDashboard } = require('../../../api/dashboard/GetDashboard');
const UpdateDashboardOrder = require('../../../api/dashboard/UpdateDashboardOrder');

describe('UpdateDashboardOrder', () => {
    test.each([
        [null, 'trackIds must be an array of chart identifiers'],
        [['valid', 2], 'trackIds must be an array of chart identifiers'],
    ])('rejects invalid identifier lists', async (trackIds, message) => {
        await expect(UpdateDashboardOrder({ models: {} })({
            data: { trackIds },
            req: {},
        })).rejects.toMatchObject({ message, statusCode: 400 });
    });

    test('rejects a list that does not contain exactly the selected charts', async () => {
        ensureDashboard.mockResolvedValue({
            charts: [{ trackId: { toString: () => 'first' }, order: 0 }],
        });
        await expect(UpdateDashboardOrder({ models: {} })({
            data: { trackIds: ['missing'] },
            req: {},
        })).rejects.toMatchObject({
            message: 'trackIds must contain exactly the selected charts',
            statusCode: 400,
        });
    });

    test('saves the requested order and emits the dashboard', async () => {
        const dashboard = {
            charts: [
                { trackId: { toString: () => 'first' }, order: 0 },
                { trackId: { toString: () => 'second' }, order: 1 },
            ],
            save: jest.fn().mockResolvedValue(),
        };
        ensureDashboard.mockResolvedValue(dashboard);
        getDashboard.mockResolvedValue({ charts: [] });
        const io = { emit: jest.fn() };

        await expect(UpdateDashboardOrder({ models: {} })({
            data: { trackIds: ['second', 'first'] },
            req: { app: { get: jest.fn().mockReturnValue(io) } },
        })).resolves.toEqual({ charts: [] });
        expect(dashboard.charts).toEqual([
            { trackId: 'second', order: 0 },
            { trackId: 'first', order: 1 },
        ]);
        expect(dashboard.save).toHaveBeenCalled();
    });
});
