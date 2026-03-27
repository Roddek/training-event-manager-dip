function AddTag({ models }) {
    return async function addTag({ data: { name, color } }) {
        const tag = new models.Tag({
            name,
            color,
        });

        await tag.save();

        return {
            status: 'success',
        };
    };
}

module.exports = AddTag;