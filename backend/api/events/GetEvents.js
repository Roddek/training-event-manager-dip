function GetEvents({ models }) {
    return async function getEvents() {
        const events = await models.Event.find()
            .populate({ path: 'tag' })
        
        return events.map((event) => ({
            name: event.name,
            date: event.date,
            isDone: event.isDone,
            // only include tag info if tag exists
            // TODO delete if after testing
            ...(event.tag
                ? {
                    tag: {
                        id: String(event.tag._id),
                        name: event.tag.name,
                        color: event.tag.color,
                    },
                }
                : {}),
        }));
    };
}

module.exports = GetEvents;