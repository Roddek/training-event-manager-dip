function GetTags({ models }) {
    return async function getTags() {
        const tags = await models.Tag.find();

        return tags.map((tag) => ({
            name: tag.name,
            color: tag.color,
        }));
    };
}

module.exports = GetTags;