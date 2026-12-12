function GetEvents({ models }) {
    return async function getEvents() {
        const events = await models.Event.find()
            .populate({ path: 'tag' })

        return events.map((event) => ({
            name: event.name,
            date: event.date,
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