const AddTrack = require('../../../api/tracks/AddTrack');

describe('AddTrack', () => {
    test.each(['bar', 'pie', 'muscle', 'fat', 'measurement'])(
        'creates a %s track',
        async (chartType) => {
            const save = jest.fn().mockResolvedValue();
            const Track = jest.fn().mockImplementation((values) => ({
                ...values,
                _id: { toString: () => 'track-1' },
                save,
            }));

            await expect(AddTrack({ models: { Track } })({ data: { chartType } }))
                .resolves.toEqual({ status: 'success', id: 'track-1' });
            expect(Track).toHaveBeenCalledWith(expect.objectContaining({
                chartType,
                startDate: expect.any(Date),
            }));
            expect(save).toHaveBeenCalled();
        },
    );

    test('rejects unsupported chart types', async () => {
        await expect(AddTrack({ models: { Track: jest.fn() } })({
            data: { chartType: 'invalid' },
        })).rejects.toMatchObject({
            message: 'Unsupported track chart type',
            statusCode: 400,
        });
    });
});
