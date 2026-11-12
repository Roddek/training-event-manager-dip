const AddEvent = require('./AddEvent');
const DeleteEvent = require('./DeleteEvent');
const EditEvent = require('./EditEvent');

describe('event endpoints', () => {
    test('creates a missing tag before creating an event', async () => {
        const tag = { _id: 'tag-1', save: jest.fn().mockResolvedValue() };
        const models = {
            Tag: jest.fn().mockImplementation((values) => Object.assign(tag, values)),
            Event: jest.fn().mockImplementation(() => ({ save: jest.fn().mockResolvedValue() })),
        };
        models.Tag.findOne = jest.fn().mockResolvedValue(null);

        await expect(AddEvent({ models })({
            data: { name: 'Run', date: '2026-01-01', tag: { name: 'Sport', color: '#123' } },
        })).resolves.toEqual({ status: 'success' });
        expect(models.Tag).toHaveBeenCalledWith({ name: 'Sport', color: '#123' });
        expect(models.Event).toHaveBeenCalledWith({
            name: 'Run',
            date: '2026-01-01',
            tag: 'tag-1',
        });
    });

    test('updates and deletes events by id', async () => {
        const models = {
            Event: {
                findByIdAndUpdate: jest.fn().mockResolvedValue(),
                findByIdAndDelete: jest.fn().mockResolvedValue(),
            },
        };

        await expect(EditEvent({ models })({
            params: { eventId: 'event-1' },
            body: { title: 'Updated', date: '2026-02-01', tagIds: ['tag-1'] },
        })).resolves.toEqual({ status: 'success' });
        expect(models.Event.findByIdAndUpdate).toHaveBeenCalledWith('event-1', {
            title: 'Updated',
            date: '2026-02-01',
            tags: ['tag-1'],
        });
        await expect(DeleteEvent({ models })({ params: { eventId: 'event-1' } }))
            .resolves.toBeUndefined();
        expect(models.Event.findByIdAndDelete).toHaveBeenCalledWith('event-1');
    });
});
