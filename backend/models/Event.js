const { Schema, model } = require('mongoose');

const EventSchema = new Schema({
    tag: {
        type: Schema.Types.ObjectId,
        ref: 'Tag',
        required: false,
    },
    name: {
        type: String,
        required: true,
    },
    date: {
        type: String,
        required: true,
    },
}, { versionKey: false });

const Event = model('Event', EventSchema);
module.exports = Event;