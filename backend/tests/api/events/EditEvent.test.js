const EditEvent = require('../../../api/events/EditEvent');

test('EditEvent updates the event fields', async () => {
    const findByIdAndUpdate = jest.fn().mockResolvedValue();
    const models = { Event: { findByIdAndUpdate } };

    await expect(EditEvent({ models })({
        params: { eventId: 'event-1' },
        body: { title: 'Updated', date: '2026-02-01', tagIds: ['tag-1'] },
    })).resolves.toEqual({ status: 'success' });
    expect(findByIdAndUpdate).toHaveBeenCalledWith('event-1', {
        title: 'Updated',
        date: '2026-02-01',
        tags: ['tag-1'],
    });
});
