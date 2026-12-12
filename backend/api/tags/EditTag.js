const publishDashboardUpdate = require('../dashboard/utils/publishDashboardUpdate');

function EditTag({ models }) {
    return async function editTag({ params: { tagId }, data: { name, color }, req }) {
        await models.Tag.findByIdAndUpdate(tagId, { name, color });
        await publishDashboardUpdate(req, models);

        return {
            status: 'success',
        };
    };
}

module.exports = EditTag;