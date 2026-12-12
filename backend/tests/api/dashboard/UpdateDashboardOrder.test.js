jest.mock('../../../api/dashboard/GetDashboard', () => ({
    getDashboard: jest.fn().mockResolvedValue({ charts: [] }),
}));

const { getDashboard } = require('../../../api/dashboard/GetDashboard');
const UpdateDashboardOrder = require('../../../api/dashboard/UpdateDashboardOrder');

describe('UpdateDashboardOrder', () => {
    test.each([
        [null, 'trackIds must be an array of chart identifiers'],
        [['valid', 2], 'trackIds must be an array of chart identifiers'],
        [['valid', 'valid'], 'trackIds must be an array of chart identifiers'],
    ])('rejects invalid identifier lists', async (trackIds, message) => {
        await expect(UpdateDashboardOrder({ models: {} })({
            data: { trackIds },
            req: {},
        })).rejects.toMatchObject({ message, statusCode: 400 });
    });

    test('rejects a list that does not contain exactly the selected charts', async () => {
        const models = {
            RemoteDashboardChart: {
                find: jest.fn().mockReturnValue({
                    lean: jest.fn().mockResolvedValue([
                        { trackId: { toString: () => 'first' }, order: 0 },
                    ]),
                }),
            },
        };
        await expect(UpdateDashboardOrder({ models })({
            data: { trackIds: ['missing'] },
            req: {},
        })).rejects.toMatchObject({
            message: 'trackIds must contain exactly the selected charts',
            statusCode: 400,
        });
    });

    test('stores the requested order and emits the dashboard', async () => {
        const bulkWrite = jest.fn().mockResolvedValue();
        const models = {
            RemoteDashboardChart: {
                find: jest.fn().mockReturnValue({
                    lean: jest.fn().mockResolvedValue([
                        { _id: 'entry-first', trackId: { toString: () => 'first' }, order: 0 },
                        { _id: 'entry-second', trackId: { toString: () => 'second' }, order: 1 },
                    ]),
                }),
                bulkWrite,
            },
        };
        const io = { emit: jest.fn() };

        await expect(UpdateDashboardOrder({ models })({
            data: { trackIds: ['second', 'first'] },
            req: { app: { get: jest.fn().mockReturnValue(io) } },
        })).resolves.toEqual({ charts: [] });
        expect(bulkWrite).toHaveBeenCalledWith([
            {
                updateOne: {
                    filter: { _id: 'entry-second' },
                    update: { $set: { order: 0 } },
                },
            },
            {
                updateOne: {
                    filter: { _id: 'entry-first' },
                    update: { $set: { order: 1 } },
                },
            },
        ]);
        expect(getDashboard).toHaveBeenCalledWith({ models });
        expect(io.emit).toHaveBeenCalledWith('dashboard:updated', { charts: [] });
    });
});
