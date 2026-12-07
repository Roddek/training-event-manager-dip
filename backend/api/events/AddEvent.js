const publishDashboardUpdate = require('../dashboard/utils/publishDashboardUpdate');

function AddEvent({ models }) {
    return async function addEvent({ data: { name, date, tag: { name: tagName, color } }, req }) {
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

        await models.Event.findOneAndUpdate(
            { date },
            { $set: { name, tag: tag._id } },
            { upsert: true },
        );
        await publishDashboardUpdate(req, models);

        return {
            status: 'success',
        };
    };
}

module.exports = AddEvent;