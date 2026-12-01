const AddTag = require('../../../api/tags/AddTag');

test('AddTag creates and saves a tag', async () => {
    const save = jest.fn().mockResolvedValue();
    const Tag = jest.fn().mockImplementation((values) => ({ ...values, save }));

    await expect(AddTag({ models: { Tag } })({
        data: { name: 'Training', color: '#2563eb' },
    })).resolves.toEqual({ status: 'success' });
    expect(Tag).toHaveBeenCalledWith({ name: 'Training', color: '#2563eb' });
    expect(save).toHaveBeenCalled();
});
