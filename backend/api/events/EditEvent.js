function EditEvent({ models }) {
    return async function editEvent({ params: { eventId }, body: { title, date, tagIds } }) {
        await models.Event.findByIdAndUpdate(eventId, { title, date, tags: tagIds });

        return {
            status: 'success',
        };
    };
}

module.exports = EditEvent;