const { Schema, model, models } = require('mongoose');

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
    isDone: {
        type: Boolean,
        required: true,
        default: false,
    },
});

const Event = model('Event', EventSchema);
module.exports = Event;