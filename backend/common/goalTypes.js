const ONE_RM_EXERCISES = {
    BENCH_PRESS: 'BENCH_PRESS',
    SQUAT: 'SQUAT',
    DEADLIFT: 'DEADLIFT',
    OVERHEAD_PRESS: 'OVERHEAD_PRESS',
    BARBELL_ROW: 'BARBELL_ROW',
};

const GOAL_TYPES = {
    WEIGHT_LOSS: 'WEIGHT_LOSS',
    BMI: 'BMI',
    MUSCLE_GAIN: 'MUSCLE_GAIN',
    ONE_RM: 'ONE_RM',
};

function isSupportedGoalType(type) {
    return Boolean(type) && Object.prototype.hasOwnProperty.call(GOAL_TYPES, type);
}

function isSupportedOneRmExercise(exerciseType) {
    return (
        Boolean(exerciseType) && Object.prototype.hasOwnProperty.call(ONE_RM_EXERCISES, exerciseType)
    );
}

function getGoalDisplayName(type, params = {}) {
    if (type === GOAL_TYPES.WEIGHT_LOSS) return 'Fat loss';
    if (type === GOAL_TYPES.BMI) return 'BMI';
    if (type === GOAL_TYPES.MUSCLE_GAIN) return 'Muscle gain';
    if (type === GOAL_TYPES.ONE_RM) {
        const exercise = params?.exerciseType;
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

    return String(type ?? 'Goal');
}

module.exports = {
    GOAL_TYPES,
    ONE_RM_EXERCISES,
    isSupportedGoalType,
    isSupportedOneRmExercise,
    getGoalDisplayName,
};
