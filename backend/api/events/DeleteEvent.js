const publishDashboardUpdate = require('../dashboard/utils/publishDashboardUpdate');

function DeleteEvent({ models }) {
    return async function deleteEvent({ params: { eventId }, req }) {
        await models.Event.findByIdAndDelete(eventId);
        await publishDashboardUpdate(req, models);
    };
}

module.exports = DeleteEvent;