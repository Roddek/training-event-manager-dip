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

function getGoalDisplayName(type) {
    if (type === GOAL_TYPES.WEIGHT_LOSS) return 'Fat loss';
    if (type === GOAL_TYPES.MUSCLE_GAIN) return 'Muscle gain';
    /*
    if (type === GOAL_TYPES.ONE_RM) {
        const exercise = exerciseType;
        if (!exercise) return '1RM';
        const labels = {
            BENCH_PRESS: 'Bench press',
            SQUAT: 'Squat',
            DEADLIFT: 'Deadlift',
            OVERHEAD_PRESS: 'Overhead press',
            BARBELL_ROW: 'Barbell row',
        };

        return `1RM - ${labels[exercise] ?? exercise}`;
    }
    */

    return String(type ?? 'Goal');
}

module.exports = {
    GOAL_TYPES,
    isSupportedGoalType,
    getGoalDisplayName,
};
