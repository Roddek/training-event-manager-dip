const { Schema, model, models } = require('mongoose');

const EventSchema = new Schema({
    tagId: {
        type: Schema.Types.ObjectId,
        ref: 'Tag',
        required: true,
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
        default: false,
    },
});

const Event = model('Event', EventSchema);
module.exports = Event;