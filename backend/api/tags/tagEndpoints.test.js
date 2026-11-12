const AddTag = require('./AddTag');
const DeleteTag = require('./DeleteTag');
const EditTag = require('./EditTag');
const GetTags = require('./GetTags');

describe('tag endpoints', () => {
    test('creates a tag', async () => {
        const save = jest.fn().mockResolvedValue();
        const models = {
            Tag: jest.fn().mockImplementation((values) => ({ ...values, save })),
        };

        await expect(AddTag({ models })({
            data: { name: 'Training', color: '#2563eb' },
        })).resolves.toEqual({ status: 'success' });
        expect(models.Tag).toHaveBeenCalledWith({ name: 'Training', color: '#2563eb' });
        expect(save).toHaveBeenCalled();
    });

    test('updates, deletes, and lists tags', async () => {
        const models = {
            Tag: {
                findByIdAndUpdate: jest.fn().mockResolvedValue(),
                findByIdAndDelete: jest.fn().mockResolvedValue(),
                find: jest.fn().mockResolvedValue([
                    { name: 'Training', color: '#2563eb', ignored: 'field' },
                ]),
            },
        };

        await expect(EditTag({ models })({
            params: { tagId: 'tag-1' },
            data: { name: 'Cardio', color: '#dc2626' },
        })).resolves.toEqual({ status: 'success' });
        expect(models.Tag.findByIdAndUpdate).toHaveBeenCalledWith('tag-1', {
            name: 'Cardio',
            color: '#dc2626',
        });
        await expect(DeleteTag({ models })({ params: { tagId: 'tag-1' } }))
            .resolves.toEqual({ status: 'success' });
        await expect(GetTags({ models })()).resolves.toEqual([
            { name: 'Training', color: '#2563eb' },
        ]);
    });
});
