// Retained for possible future support, but not accepted by the current app.
/*
const ONE_RM_EXERCISES = {
    BENCH_PRESS: 'BENCH_PRESS',
    SQUAT: 'SQUAT',
    DEADLIFT: 'DEADLIFT',
    OVERHEAD_PRESS: 'OVERHEAD_PRESS',
    BARBELL_ROW: 'BARBELL_ROW',
};
*/

const GOAL_TYPES = {
    WEIGHT_LOSS: 'WEIGHT_LOSS',
    MUSCLE_GAIN: 'MUSCLE_GAIN',
    // BMI and ONE_RM remain disabled until their app flows are implemented.
    /*
    BMI: 'BMI',
    ONE_RM: 'ONE_RM',
    */
};

function isSupportedGoalType(type) {
    return Boolean(type) && Object.prototype.hasOwnProperty.call(GOAL_TYPES, type);
}

/*
function isSupportedOneRmExercise(exerciseType) {
    return (
        Boolean(exerciseType) && Object.prototype.hasOwnProperty.call(ONE_RM_EXERCISES, exerciseType)
    );
}
*/

module.exports = {
    GOAL_TYPES,
    isSupportedGoalType,
};
