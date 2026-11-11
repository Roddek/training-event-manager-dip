const GetTest = require('../api/tests/GetTest');
const CreateUser = require('../api/user/CreateUser');
const GetUser = require('../api/user/GetUser');
const EditUser = require('../api/user/EditUser');

const AddTag = require('../api/tags/AddTag');
const GetTags = require('../api/tags/GetTags');
const EditTag = require('../api/tags/EditTag');
const DeleteTag = require('../api/tags/DeleteTag');

const GetEvents = require('../api/events/GetEvents');
const DeleteEvent = require('../api/events/DeleteEvent');
const AddEvent = require('../api/events/AddEvent');
const EditEvent = require('../api/events/EditEvent');

const AddGoal = require('../api/goals/AddGoal');
const GetGoals = require('../api/goals/GetGoals');
const EditGoal = require('../api/goals/EditGoal');
const DeleteGoal = require('../api/goals/DeleteGoal');
const AddTrack = require('../api/tracks/AddTrack');
const GetTracks = require('../api/tracks/GetTracks');
const DeleteTrack = require('../api/tracks/DeleteTrack');
const EditTrack = require('../api/tracks/EditTrack');
const AddTrackedLBM = require('../api/tracks/AddTrackedLBM');
const DeleteTrackedLBM = require('../api/tracks/DeleteTrackedLBM');
const AddTrackedFatMass = require('../api/tracks/AddTrackedFatMass');
const DeleteTrackedFatMass = require('../api/tracks/DeleteTrackedFatMass');
const GetDashboard = require('../api/dashboard/GetDashboard');
const AddDashboardChart = require('../api/dashboard/AddDashboardChart');
const RemoveDashboardChart = require('../api/dashboard/RemoveDashboardChart');
const UpdateDashboardOrder = require('../api/dashboard/UpdateDashboardOrder');

function configureOperations({ models, services }) {
    const getTest = GetTest({ models, services });
    const createUser = CreateUser({ models, services });
    const getUser = GetUser({ models, services });
    const editUser = EditUser({ models, services });
    const addTag = AddTag({ models, services });
    const getTags = GetTags({ models, services });
    const editTag = EditTag({ models, services });
    const deleteTag = DeleteTag({ models, services });
    const getEvents = GetEvents({ models, services });
    const deleteEvent = DeleteEvent({ models, services });
    const addEvent = AddEvent({ models, services });
    const editEvent = EditEvent({ models, services });
    const addGoal = AddGoal({ models, services });
    const getGoals = GetGoals({ models, services });
    const editGoal = EditGoal({ models, services });
    const deleteGoal = DeleteGoal({ models, services });
    const addTrack = AddTrack({ models, services });
    const getTracks = GetTracks({ models, services });
    const deleteTrack = DeleteTrack({ models, services });
    const editTrack = EditTrack({ models, services });
    const addTrackedLBM = AddTrackedLBM({ models, services });
    const deleteTrackedLBM = DeleteTrackedLBM({ models, services });
    const addTrackedFatMass = AddTrackedFatMass({ models, services });
    const deleteTrackedFatMass = DeleteTrackedFatMass({ models, services });
    const getDashboard = GetDashboard({ models });
    const addDashboardChart = AddDashboardChart({ models });
    const removeDashboardChart = RemoveDashboardChart({ models });
    const updateDashboardOrder = UpdateDashboardOrder({ models });

    return {
        getTest,
        createUser,
        getUser,
        editUser,
        addTag,
        getTags,
        editTag,
        deleteTag,
        getEvents,
        deleteEvent,
        addEvent,
        editEvent,
        addGoal,
        getGoals,
        editGoal,
        deleteGoal,
        addTrack,
        getTracks,
        deleteTrack,
        editTrack,
        addTrackedLBM,
        deleteTrackedLBM,
        addTrackedFatMass,
        deleteTrackedFatMass,
        getDashboard,
        addDashboardChart,
        removeDashboardChart,
        updateDashboardOrder,
    };
}

module.exports = configureOperations;
