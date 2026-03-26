const { Schema, model, models } = require('mongoose');

const UserSchema = new Schema({
    age: {
        type: Number,
        allowNull: true,
    },
    height: {
        type: Number,
        allowNull: true,
    },
    weight: {
        type: Number,
        allowNull: true,
    },
    experienceAge: {
        type: Number,
        allowNull: true,
    },
});

const Users = model('Users', UserSchema);

module.exports = Users;
