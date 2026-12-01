const publishDashboardUpdate = require('../dashboard/utils/publishDashboardUpdate');

function DeleteTag({ models }) {
    return async function deleteTag({ params: { tagId }, req }) {
        await models.Tag.findByIdAndDelete(tagId);
        await publishDashboardUpdate(req, models);

        return {
            status: 'success',
        };
    };
}

module.exports = DeleteTag;