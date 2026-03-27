function DeleteEvent({ models }) {
    return async function deleteEvent({ params: { eventId } }) {
        await models.Event.findByIdAndDelete(eventId);
    };
}

module.exports = DeleteEvent;