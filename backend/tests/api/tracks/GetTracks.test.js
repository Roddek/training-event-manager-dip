const GetTracks = require('../../../api/tracks/GetTracks');

describe('GetTracks', () => {
    test('returns normalized tracks, measurements, and colors in date order', async () => {
        const trackId = { toString: () => 'track-1', getTimestamp: () => new Date('2026-01-01') };
        const firstMeasurement = {
            _id: { toString: () => 'data-1' },
            value: 80,
            type: 'weight',
            date: new Date('2026-01-02'),
            colorId: { toString: () => 'color-1' },
        };
        const secondMeasurement = {
            _id: { toString: () => 'data-2' },
            value: 79,
            type: 'weight',
            date: new Date('2026-01-01'),
            colorId: null,
        };
        const models = {
            Track: {
                find: jest.fn().mockReturnValue({
                    sort: jest.fn().mockReturnValue({
                        lean: jest.fn().mockResolvedValue([{
                            _id: trackId,
                            chartType: 'measurement',
                            initialLBM: null,
                            startDate: null,
                        }]),
                    }),
                }),
            },
            TrackedData: {
                find: jest.fn().mockReturnValue({
                    sort: jest.fn().mockReturnValue({
                        lean: jest.fn().mockResolvedValue([firstMeasurement, secondMeasurement]),
                    }),
                }),
            },
            TrackColor: {
                find: jest.fn().mockReturnValue({
                    lean: jest.fn().mockResolvedValue([
                        { _id: { toString: () => 'color-1' }, color: '#2563eb' },
                    ]),
                }),
            },
        };

        await expect(GetTracks({ models })()).resolves.toEqual([{
            id: 'track-1',
            chartType: 'measurement',
            initialLBM: null,
            startDate: '2026-01-01T00:00:00.000Z',
            trackColors: [{ id: 'color-1', color: '#2563eb' }],
            trackedDatas: [
                {
                    id: 'data-2',
                    value: 79,
                    type: 'weight',
                    date: '2026-01-01T00:00:00.000Z',
                    colorId: null,
                },
                {
                    id: 'data-1',
                    value: 80,
                    type: 'weight',
                    date: '2026-01-02T00:00:00.000Z',
                    colorId: 'color-1',
                },
            ],
        }]);
    });
});
