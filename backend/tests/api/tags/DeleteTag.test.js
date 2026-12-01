const DeleteTag = require('../../../api/tags/DeleteTag');

test('DeleteTag removes a tag by id', async () => {
    const findByIdAndDelete = jest.fn().mockResolvedValue();
    await expect(DeleteTag({ models: { Tag: { findByIdAndDelete } } })({
        params: { tagId: 'tag-1' },
    })).resolves.toEqual({ status: 'success' });
    expect(findByIdAndDelete).toHaveBeenCalledWith('tag-1');
});
