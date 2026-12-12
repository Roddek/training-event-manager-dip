const EditTag = require('../../../api/tags/EditTag');

test('EditTag updates name and color', async () => {
    const findByIdAndUpdate = jest.fn().mockResolvedValue();
    await expect(EditTag({ models: { Tag: { findByIdAndUpdate } } })({
        params: { tagId: 'tag-1' },
        data: { name: 'Cardio', color: '#dc2626' },
    })).resolves.toEqual({ status: 'success' });
    expect(findByIdAndUpdate).toHaveBeenCalledWith('tag-1', {
        name: 'Cardio',
        color: '#dc2626',
    });
});
