const publishDashboardUpdate = require('../dashboard/utils/publishDashboardUpdate');

function EditEvent({ models }) {
    return async function editEvent({ params: { eventId }, data, req }) {
        const { name, date, isDone, tag } = data;
        const update = { name, date, isDone };
        if (tag) {
            let savedTag = await models.Tag.findOne({ name: tag.name });
            if (!savedTag) {
                savedTag = new models.Tag({ name: tag.name, color: tag.color });
                await savedTag.save();
            }
            update.tag = savedTag._id;
        }
        await models.Event.findByIdAndUpdate(eventId, update);
        await publishDashboardUpdate(req, models);

        return {
            status: 'success',
        };
    };
}

module.exports = EditEvent;