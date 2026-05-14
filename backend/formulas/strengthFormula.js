/**
 * Strength and 1RM (One Rep Max) Validation
 * Calculates 1RM using the Epley formula and validates goals using Elite Powerlifting Standards.
 */

// TODO: extend this with datas?
// https://strengthlevel.com/strength-standards/bench-press/kg
// https://exrx.net/Testing/WeightLifting/BenchStandardsKg
// https://symmetricstrength.com/standards#/60/kg/male/27
// https://www.strongerbyscience.com/how-to-get-strong-what-is-strong/

// TODO: calculated by Gemini 3.1 Pro
// These are approximate biological limits for raw lifters (no supportive gear).
// Represented as multiples of the user's body weight.
const EliteStrengthLimits = {
    BENCH_PRESS: 2.5,      // 2.5x bodyweight is world-class
    SQUAT: 3.5,            // 3.5x bodyweight
    DEADLIFT: 4.0,         // 4.0x bodyweight (close to absolute human limits)
    OVERHEAD_PRESS: 1.5,   // 1.5x bodyweight
    BARBELL_ROW: 2.0       // 2.0x bodyweight
};

/**
 * Calculates estimated 1RM using the Epley formula.
 * @param {number} weightLifted - The weight lifted in kg.
 * @param {number} reps - The number of repetitions completed.
 * @returns {number} Estimated 1RM in kg.
 */
function calculateEpley1RM(weightLifted, reps) {
    if (reps === 1) return weightLifted;
    // Epley formula: 1RM = weight * (1 + reps / 30)
    const estimated1RM = weightLifted * (1 + (reps / 30));
    return Math.round(estimated1RM);
}

/**
 * Validates if the user's target 1RM is biologically realistic for their body weight.
 * @param {number} currentWeightKg - The user's current body weight.
 * @param {number} target1RMKg - The target 1RM the user wants to achieve.
 * @param {string} exerciseType - Must match one of the EliteStrengthLimits keys (e.g., 'BENCH_PRESS').
 * @returns {Object} { isRealistic: boolean, message: string }
 */
function validate1RMGoal(currentWeightKg, target1RMKg, exerciseType) {
    const limitMultiplier = EliteStrengthLimits[exerciseType];
    
    // If we don't have biological limits for this specific exercise (e.g., bicep curls), bypass validation
    if (!limitMultiplier) {
        return { 
            isRealistic: true, 
            message: 'Exercise not tracked for absolute biological limits. Goal accepted.' 
        };
    }

    // Calculate the absolute human ceiling for this user's current weight
    const absoluteHumanCeilingKg = currentWeightKg * limitMultiplier;

    if (target1RMKg > absoluteHumanCeilingKg) {
        return {
            isRealistic: false,
            message: `Biomechanial limitation: A ${target1RMKg} kg ${exerciseType.replace('_', ' ').toLowerCase()} at a body weight of ${currentWeightKg} kg is beyond raw elite human limits.`,
            explanation: `The world's most elite athletes top out at roughly ${limitMultiplier}x bodyweight for this lift. Your goal would require lifting ${(target1RMKg / currentWeightKg).toFixed(1)}x your body weight. Please lower your target.`
        };
    }

    return {
        isRealistic: true,
        message: 'Your strength goal is within natural human biomechanical limits!'
    };
}

module.exports = {
    EliteStrengthLimits,
    calculateEpley1RM,
    validate1RMGoal
};