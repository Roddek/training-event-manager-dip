const AddEvent = require('../../../api/events/AddEvent');

describe('AddEvent', () => {
    test('reuses an existing tag', async () => {
        const tag = { _id: 'tag-1' };
        const findOneAndUpdate = jest.fn().mockResolvedValue();
        const models = {
            Tag: {
                findOne: jest.fn().mockResolvedValue(tag),
            },
            Event: { findOneAndUpdate },
        };

        await expect(AddEvent({ models })({
            data: { name: 'Run', date: '2026-01-01', tag: { name: 'Sport', color: '#123' } },
        })).resolves.toEqual({ status: 'success' });
        expect(models.Tag.findOne).toHaveBeenCalledWith({ name: 'Sport' });
        expect(findOneAndUpdate).toHaveBeenCalledWith(
            { date: '2026-01-01' },
            { $set: { name: 'Run', tag: 'tag-1' } },
            { upsert: true },
        );
    });

    test('creates a tag when no matching tag exists', async () => {
        const tagSave = jest.fn().mockResolvedValue();
        const tag = { _id: 'tag-1', save: tagSave };
        const findOneAndUpdate = jest.fn().mockResolvedValue();
        const models = {
            Tag: jest.fn().mockImplementation((values) => Object.assign(tag, values)),
            Event: { findOneAndUpdate },
        };
        models.Tag.findOne = jest.fn().mockResolvedValue(null);

        await AddEvent({ models })({
            data: { name: 'Run', date: '2026-01-01', tag: { name: 'Sport', color: '#123' } },
        });
        expect(models.Tag).toHaveBeenCalledWith({ name: 'Sport', color: '#123' });
        expect(tagSave).toHaveBeenCalled();
        expect(findOneAndUpdate).toHaveBeenCalledWith(
            { date: '2026-01-01' },
            { $set: { name: 'Run', tag: 'tag-1' } },
            { upsert: true },
        );
    });
});
