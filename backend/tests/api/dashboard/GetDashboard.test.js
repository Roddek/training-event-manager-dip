const { ensureDashboard, getDashboard } = require('../../../api/dashboard/GetDashboard');

describe('GetDashboard', () => {
    test('ensures the default dashboard and serializes charts, events, and user', async () => {
        const trackId = { toString: () => 'track-1', getTimestamp: () => new Date('2026-01-01') };
        const dashboard = {
            charts: [{ trackId, order: 1 }],
        };
        const track = {
            _id: trackId,
            chartType: 'weight',
            initialLBM: 60,
            startDate: new Date('2026-01-01'),
        };
        const measurement = {
            _id: { toString: () => 'data-1' },
            value: 80,
            type: 'weight',
            colorId: null,
            date: new Date('2026-01-02'),
        };
        const models = {
            RemoteDashboard: {
                findOneAndUpdate: jest.fn().mockResolvedValue(dashboard),
            },
            Track: {
                find: jest.fn().mockReturnValue({
                    lean: jest.fn().mockResolvedValue([track]),
                }),
            },
            TrackedData: {
                find: jest.fn().mockReturnValue({
                    sort: jest.fn().mockReturnValue({
                        lean: jest.fn().mockResolvedValue([measurement]),
                    }),
                }),
            },
            Event: {
                find: jest.fn().mockReturnValue({
                    populate: jest.fn().mockReturnValue({
                        lean: jest.fn().mockResolvedValue([
                            {
                                name: 'Run',
                                date: '2026-01-02',
                                isDone: true,
                                tag: { _id: { toString: () => 'tag-1' }, name: 'Sport', color: '#123' },
                            },
                        ]),
                    }),
                }),
            },
            User: {
                findOne: jest.fn().mockReturnValue({
                    lean: jest.fn().mockResolvedValue({ weight: 80 }),
                }),
            },
        };

        const result = await getDashboard({ models });

        expect(result).toEqual({
            charts: [{
                id: 'track-1',
                chartType: 'weight',
                initialLBM: 60,
                startDate: '2026-01-01T00:00:00.000Z',
                order: 1,
                trackedDatas: [{
                    id: 'data-1',
                    value: 80,
                    type: 'weight',
                    colorId: null,
                    date: '2026-01-02T00:00:00.000Z',
                }],
            }],
            events: [{
                name: 'Run',
                date: '2026-01-02',
                isDone: true,
                tag: { id: 'tag-1', name: 'Sport', color: '#123' },
            }],
            user: { weight: 80 },
        });
        expect(models.RemoteDashboard.findOneAndUpdate).toHaveBeenCalledWith(
            { key: 'default' },
            { $setOnInsert: { key: 'default', charts: [] } },
            { upsert: true, returnDocument: 'after' },
        );
    });

    test('exposes an endpoint factory that delegates to getDashboard', async () => {
        const models = {
            RemoteDashboard: {
                findOneAndUpdate: jest.fn().mockResolvedValue({ charts: [] }),
            },
            Track: {
                find: jest.fn().mockReturnValue({
                    lean: jest.fn().mockResolvedValue([]),
                }),
            },
            TrackedData: {
                find: jest.fn(),
            },
            Event: {
                find: jest.fn().mockReturnValue({
                    populate: jest.fn().mockReturnValue({
                        lean: jest.fn().mockResolvedValue([]),
                    }),
                }),
            },
            User: {
                findOne: jest.fn().mockReturnValue({
                    lean: jest.fn().mockResolvedValue(null),
                }),
            },
        };
        const endpoint = require('../../../api/dashboard/GetDashboard')({ models });
        await expect(endpoint()).resolves.toEqual({
            charts: [],
            events: [],
            user: null,
        });
    });
});
