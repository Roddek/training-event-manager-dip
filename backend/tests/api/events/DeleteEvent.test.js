const DeleteEvent = require('../../../api/events/DeleteEvent');

test('DeleteEvent deletes the event by id', async () => {
    const findByIdAndDelete = jest.fn().mockResolvedValue();
    await expect(DeleteEvent({ models: { Event: { findByIdAndDelete } } })({
        params: { eventId: 'event-1' },
    })).resolves.toBeUndefined();
    expect(findByIdAndDelete).toHaveBeenCalledWith('event-1');
});
