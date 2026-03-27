function DeleteTag({ models }) {
    return async function deleteTag({ params: { tagId } }) {
        await models.Tag.findByIdAndDelete(tagId);

        return {
            status: 'success',
        };
    };
}

module.exports = DeleteTag;