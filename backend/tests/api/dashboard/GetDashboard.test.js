const { getDashboard } = require('../../../api/dashboard/GetDashboard');

describe('GetDashboard', () => {
    test('serializes dashboard charts, series, events, and user', async () => {
        const trackId = { toString: () => 'track-1', getTimestamp: () => new Date('2026-01-01') };
        const seriesId = { toString: () => 'series-1' };
        const measurement = {
            _id: { toString: () => 'data-1' },
            seriesId,
            value: 80,
            date: new Date('2026-01-02'),
        };
        const models = {
            RemoteDashboardChart: {
                find: jest.fn().mockReturnValue({
                    sort: jest.fn().mockReturnValue({
                        lean: jest.fn().mockResolvedValue([{ trackId, order: 1 }]),
                    }),
                }),
            },
            Track: {
                find: jest.fn().mockReturnValue({
                    lean: jest.fn().mockResolvedValue([{
                        _id: trackId,
                        chartType: 'fat',
                        initialWeight: 74.5,
                        initialBodyFatPct: 24.5,
                        startDate: new Date('2026-01-01'),
                    }]),
                }),
            },
            TrackDataSeries: {
                find: jest.fn().mockReturnValue({
                    sort: jest.fn().mockReturnValue({
                        lean: jest.fn().mockResolvedValue([
                            { _id: seriesId, type: 'weight', color: '#2563eb' },
                        ]),
                    }),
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
                                tag: { _id: { toString: () => 'tag-1' }, name: 'Sport', color: '#123' },
                            },
                            {
                                name: 'Walk',
                                date: '2026-01-02',
                                tag: null,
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

        await expect(getDashboard({ models })).resolves.toEqual({
            charts: [{
                id: 'track-1',
                chartType: 'fat',
                initialWeight: 74.5,
                initialBodyFatPct: 24.5,
                startDate: '2026-01-01T00:00:00.000Z',
                order: 1,
                prediction: {
                    data: [],
                    error: 'Enter an initial body weight and complete your body fat, height, age, activity level and daily calorie intake in your profile.',
                    parameters: null,
                },
                trackDataSeries: [{ id: 'series-1', type: 'weight', color: '#2563eb' }],
                trackedDatas: [{
                    id: 'data-1',
                    value: 80,
                    type: 'weight',
                    date: '2026-01-02T00:00:00.000Z',
                }],
            }],
            events: [{
                name: 'Run',
                date: '2026-01-02',
                tag: { id: 'tag-1', name: 'Sport', color: '#123' },
            }, {
                name: 'Walk',
                date: '2026-01-02',
            }],
            user: { weight: 80 },
        });
    });

    test('returns empty data when no charts, events, or user exist', async () => {
        const models = {
            RemoteDashboardChart: {
                find: jest.fn().mockReturnValue({
                    sort: jest.fn().mockReturnValue({ lean: jest.fn().mockResolvedValue([]) }),
                }),
            },
            Track: { find: jest.fn().mockReturnValue({ lean: jest.fn().mockResolvedValue([]) }) },
            Event: {
                find: jest.fn().mockReturnValue({
                    populate: jest.fn().mockReturnValue({
                        lean: jest.fn().mockResolvedValue([]),
                    }),
                }),
            },
            User: {
                findOne: jest.fn().mockReturnValue({ lean: jest.fn().mockResolvedValue(null) }),
            },
        };
        await expect(getDashboard({ models })).resolves.toEqual({
            charts: [],
            events: [],
            user: null,
        });
    });
});
