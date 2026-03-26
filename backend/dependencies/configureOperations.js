const GetTest = require('../api/tests/GetTest');
const CreateUser = require('../api/user/CreateUser');
const GetUser = require('../api/user/GetUser');
const EditUser = require('../api/user/EditUser');


function configureOperations({ models, services }) {
    const getTest = GetTest({ models, services });
    const createUser = CreateUser({ models, services });
    const getUser = GetUser({ models, services });
    const editUser = EditUser({ models, services });

    return {
        getTest,
        createUser,
        getUser,
        editUser,
    };
}

module.exports = configureOperations;
