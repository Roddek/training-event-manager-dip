function AddEvent({ models }) {
    return async function addEvent({ data: { name, date, tag: { name: tagName, color} } }) {
        const tagByName = await models.Tag.findOne({ name: tagName });
        let tag = tagByName;

        if(!tag) {
            console.log('no tag found');
            
            tag = new models.Tag({
                name: tagName,
                color,
            });
            await tag.save();
        }

        const event = new models.Event({
            name,
            date,
            tag: tag._id,
        });

        await event.save();

        return {
            status: 'success',
        };
    };
}

module.exports = AddEvent;