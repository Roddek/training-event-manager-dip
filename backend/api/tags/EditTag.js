function EditTag({ models }) {
    return async function editTag({ params: { tagId }, data: { name, color } }) {
        await models.Tag.findByIdAndUpdate(tagId, { name, color });

        return {
            status: 'success',
        };
    };
}

module.exports = EditTag;