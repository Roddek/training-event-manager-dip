const DeleteTrackedData = require('../../../api/tracks/DeleteTrackedData');

describe('DeleteTrackedData', () => {
    test('deletes a measurement scoped to its track', async () => {
        const findOneAndDelete = jest.fn().mockResolvedValue();
        const seriesId = 'series-1';
        const models = {
            TrackDataSeries: {
                find: jest.fn().mockReturnValue({
                    select: jest.fn().mockReturnValue({
                        lean: jest.fn().mockResolvedValue([{ _id: seriesId }]),
                    }),
                }),
            },
            TrackedData: { findOneAndDelete },
        };

        await expect(DeleteTrackedData({ models })({
            params: { trackId: 'track-1', trackedDataId: 'data-1' },
        })).resolves.toEqual({ status: 'success' });
        expect(findOneAndDelete).toHaveBeenCalledWith({
            _id: 'data-1',
            seriesId: { $in: [seriesId] },
        });
    });
});
