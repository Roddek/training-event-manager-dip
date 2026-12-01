const AddEvent = require('../../../api/events/AddEvent');

describe('AddEvent', () => {
    test('reuses an existing tag', async () => {
        const tag = { _id: 'tag-1' };
        const eventSave = jest.fn().mockResolvedValue();
        const models = {
            Tag: {
                findOne: jest.fn().mockResolvedValue(tag),
            },
            Event: jest.fn().mockImplementation((values) => ({ ...values, save: eventSave })),
        };

        await expect(AddEvent({ models })({
            data: { name: 'Run', date: '2026-01-01', tag: { name: 'Sport', color: '#123' } },
        })).resolves.toEqual({ status: 'success' });
        expect(models.Tag.findOne).toHaveBeenCalledWith({ name: 'Sport' });
        expect(models.Event).toHaveBeenCalledWith({
            name: 'Run',
            date: '2026-01-01',
            tag: 'tag-1',
        });
        expect(eventSave).toHaveBeenCalled();
    });

    test('creates a tag when no matching tag exists', async () => {
        const tagSave = jest.fn().mockResolvedValue();
        const tag = { _id: 'tag-1', save: tagSave };
        const models = {
            Tag: jest.fn().mockImplementation((values) => Object.assign(tag, values)),
            Event: jest.fn().mockImplementation(() => ({ save: jest.fn() })),
        };
        models.Tag.findOne = jest.fn().mockResolvedValue(null);

        await AddEvent({ models })({
            data: { name: 'Run', date: '2026-01-01', tag: { name: 'Sport', color: '#123' } },
        });
        expect(models.Tag).toHaveBeenCalledWith({ name: 'Sport', color: '#123' });
        expect(tagSave).toHaveBeenCalled();
    });
});
