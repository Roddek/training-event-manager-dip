const GetTracks = require('../../../api/tracks/GetTracks');

describe('GetTracks', () => {
    test('does not fetch the user when there are no prediction tracks', async () => {
        const trackId = { toString: () => 'track-1', getTimestamp: () => new Date('2026-01-01') };
        const findUser = jest.fn();
        const models = {
            Track: {
                find: jest.fn().mockReturnValue({
                    sort: jest.fn().mockReturnValue({
                        lean: jest.fn().mockResolvedValue([{
                            _id: trackId,
                            chartType: 'bar',
                            initialWeight: null,
                            initialBodyFatPct: null,
                            startDate: null,
                        }]),
                    }),
                }),
            },
            TrackDataSeries: {
                find: jest.fn().mockReturnValue({
                    sort: jest.fn().mockReturnValue({
                        lean: jest.fn().mockResolvedValue([]),
                    }),
                }),
            },
            TrackedData: {
                find: jest.fn().mockReturnValue({
                    sort: jest.fn().mockReturnValue({
                        lean: jest.fn().mockResolvedValue([]),
                    }),
                }),
            },
            User: { findOne: findUser },
        };

        const tracks = await GetTracks({ models })();

        expect(tracks).toHaveLength(1);
        expect(tracks[0].prediction).toBeUndefined();
        expect(findUser).not.toHaveBeenCalled();
    });

    test('returns track series and measurements in date order', async () => {
        const trackId = { toString: () => 'track-1', getTimestamp: () => new Date('2026-01-01') };
        const seriesId = { toString: () => 'series-1' };
        const firstMeasurement = {
            _id: { toString: () => 'data-1' },
            seriesId,
            value: 80,
            date: new Date('2026-01-02'),
        };
        const secondMeasurement = {
            _id: { toString: () => 'data-2' },
            seriesId,
            value: 79,
            date: new Date('2026-01-01'),
        };
        const models = {
            Track: {
                find: jest.fn().mockReturnValue({
                    sort: jest.fn().mockReturnValue({
                        lean: jest.fn().mockResolvedValue([{
                            _id: trackId,
                            chartType: 'fat',
                            initialWeight: 74.5,
                            initialBodyFatPct: null,
                            startDate: null,
                        }]),
                    }),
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
                        lean: jest.fn().mockResolvedValue([firstMeasurement, secondMeasurement]),
                    }),
                }),
            },
            User: {
                findOne: jest.fn().mockReturnValue({
                    lean: jest.fn().mockResolvedValue(null),
                }),
            },
        };

        await expect(GetTracks({ models })()).resolves.toEqual([{
            id: 'track-1',
            chartType: 'fat',
            initialWeight: 74.5,
            initialBodyFatPct: null,
            startDate: '2026-01-01T00:00:00.000Z',
            prediction: {
                data: [],
                error: 'Complete your profile to see fat-loss prediction.',
                parameters: null,
            },
            trackDataSeries: [{ id: 'series-1', type: 'weight', color: '#2563eb' }],
            trackedDatas: [
                {
                    id: 'data-2',
                    value: 79,
                    type: 'weight',
                    date: '2026-01-01T00:00:00.000Z',
                },
                {
                    id: 'data-1',
                    value: 80,
                    type: 'weight',
                    date: '2026-01-02T00:00:00.000Z',
                },
            ],
        }]);
    });
});
