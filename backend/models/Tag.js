const { Schema, model, models } = require('mongoose');

const TagSchema = new Schema({
    name: {
        type: String,
        required: true,
    },
    color: {
        type: String,
        required: true,
    },
}, { versionKey: false });

const Tag = model('Tag', TagSchema);
module.exports = Tag;