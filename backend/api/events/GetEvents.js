function GetEvents({ models }) {
    return async function getEvents() {
        const events = await models.Event.find()
            .populate({ path: 'tag' })
        
        const uniqueEvents = new Map();

        events.forEach((event) => {
            const tagId = event.tag ? String(event.tag._id) : '';
            const key = `${event.name}\u0000${event.date}\u0000${tagId}`;

            if (!uniqueEvents.has(key)) {
                uniqueEvents.set(key, {
                    name: event.name,
                    date: event.date,
                    isDone: event.isDone,
                    ...(event.tag
                        ? {
                            tag: {
                                id: tagId,
                                name: event.tag.name,
                                color: event.tag.color,
                            },
                        }
                        : {}),
                });
            }
        });

        return Array.from(uniqueEvents.values());
    };
}

module.exports = GetEvents;