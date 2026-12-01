const EditEvent = require('../../../api/events/EditEvent');

test('EditEvent updates the event fields from the API data body', async () => {
    const findByIdAndUpdate = jest.fn().mockResolvedValue();
    const models = { Event: { findByIdAndUpdate } };

    await expect(EditEvent({ models })({
        params: { eventId: 'event-1' },
        data: { name: 'Updated', date: '2026-02-01', isDone: true },
    })).resolves.toEqual({ status: 'success' });
    expect(findByIdAndUpdate).toHaveBeenCalledWith('event-1', {
        name: 'Updated',
        date: '2026-02-01',
        isDone: true,
    });
});
