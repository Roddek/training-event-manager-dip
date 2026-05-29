/**
 * Muscle Gain Validation
 * Validates the realism of muscle gain goals based on the Lyle McDonald model.
 * Takes into account training experience, current and target muscle mass, and the user's target date.
 */

const {
    calculateUserPlannedMonths,
    calculateRealisticTargetDate,
    checkIfRealistic,
} = require('./helpers');

// FFMI (Fat-Free Mass Index) formula
function calculateFFMI(heightCm, targetWeightKg, targetBodyFatPct) {
    let heightM = heightCm / 100;
    let leanBodyMass = targetWeightKg * (1 - (targetBodyFatPct / 100));
    let ffmi = leanBodyMass / (heightM * heightM);
    let normalizedFfmi = ffmi + 6.1 * (1.8 - heightM);
    
    return normalizedFfmi;
}

// Casey Butt formula for maximum natural muscle mass potential
// Returns the MAXIMUM Lean Body Mass (kg) achievable naturally
function calculateCaseyButtMaxLBM(heightCm, wristCm, ankleCm, bodyFatPct) {
    // Note: This model is very sensitive to units. Using height in centimeters here
    // yields realistic magnitude for max lean body mass.
    let height = heightCm;
    let term1 = Math.sqrt(wristCm) / 322.4;
    let term2 = Math.sqrt(ankleCm) / 241.9;
    let term3 = (bodyFatPct / 224) + 1;
    let maxLeanBodyMass = height ** 1.5 * (term1 + term2) * term3;
    
    return maxLeanBodyMass;
}

// Maximum muscle gain per month (in kg) based on the Lyle McDonald model
function getMaxGainPerMonth(trainingYears) {
    if (trainingYears < 1) return 1.0;                          // Beginner
    if (trainingYears >= 1 && trainingYears <= 2) return 0.5;   // Intermediate
    if (trainingYears > 2 && trainingYears <= 4) return 0.25;   // Advanced
    return 0.1;                                                 // Elite/Pro
}

/**
 * Lyle McDonald formula - Calculates and validates the realism of the planned muscle gain.
 * @param {number} trainingYears - How long the user has been training (in years).
 * @param {number} currentMuscleInKg - Current muscle mass in kg.
 * @param {number} targetMuscleInKg - Target muscle mass in kg.
 * @param {Date} targetDate - The user's target date to achieve the goal.
 * @returns {Object} { isRealistic: boolean, message: string }
 */
function validateMuscleGainGoal(trainingYears, currentMuscleInKg, targetMuscleInKg, targetDate, userProfile) {
    const {
        heightCm,
        targetWeightKg,
        targetBodyFatPct,
        wristCm,
        ankleCm,
        currentWeightKg,
        currentBodyFatPct,
    } = userProfile;

    // If possible, derive current/target muscle mass (lean mass) from weights and body fat.
    // Assumption: fat mass should not increase during a muscle-gain goal (ideal case).
    let resolvedCurrentMuscleInKg = currentMuscleInKg;
    let resolvedTargetMuscleInKg = targetMuscleInKg;

    let derivedTargetWeightKg = undefined;
    let derivedTargetBodyFatPct = undefined;

    if (
        Number.isFinite(currentWeightKg) &&
        currentWeightKg > 0 &&
        Number.isFinite(targetWeightKg) &&
        targetWeightKg > 0 &&
        Number.isFinite(currentBodyFatPct) &&
        currentBodyFatPct >= 0 &&
        currentBodyFatPct <= 100
    ) {
        const fatMassKg = currentWeightKg * (currentBodyFatPct / 100);
        resolvedCurrentMuscleInKg = currentWeightKg - fatMassKg;
        resolvedTargetMuscleInKg = targetWeightKg - fatMassKg;

        derivedTargetWeightKg = targetWeightKg;
        derivedTargetBodyFatPct = (fatMassKg / targetWeightKg) * 100;
    }

    const requiredGainKg = resolvedTargetMuscleInKg - resolvedCurrentMuscleInKg;

    if (requiredGainKg <= 0) {
        return {
            isRealistic: true,
            message: 'No muscle gain required, your goal is already achieved!',
        };
    }

    // For genetic checks we need a target body weight + target body fat %.
    // Prefer explicit inputs, otherwise use the derived values from the weight-based path,
    // otherwise fall back to estimating from current weight + required muscle gain.
    let targetWeightKgForChecks = targetWeightKg;
    let targetBodyFatPctForChecks = targetBodyFatPct;

    if (
        targetWeightKgForChecks === undefined &&
        Number.isFinite(derivedTargetWeightKg)
    ) {
        targetWeightKgForChecks = derivedTargetWeightKg;
    }
    if (
        targetBodyFatPctForChecks === undefined &&
        Number.isFinite(derivedTargetBodyFatPct)
    ) {
        targetBodyFatPctForChecks = derivedTargetBodyFatPct;
    }

    if (
        (targetWeightKgForChecks === undefined || targetBodyFatPctForChecks === undefined) &&
        Number.isFinite(currentWeightKg) &&
        currentWeightKg > 0 &&
        Number.isFinite(currentBodyFatPct) &&
        currentBodyFatPct >= 0 &&
        currentBodyFatPct <= 100
    ) {
        const estimatedTargetWeightKg = currentWeightKg + requiredGainKg;
        const fatMassKg = currentWeightKg * (currentBodyFatPct / 100);

        if (targetWeightKgForChecks === undefined) {
            targetWeightKgForChecks = estimatedTargetWeightKg;
        }
        if (targetBodyFatPctForChecks === undefined) {
            targetBodyFatPctForChecks = (fatMassKg / estimatedTargetWeightKg) * 100;
        }
    }

    // Genetic guard clause - Casey Butt bone structure model check
    if (
        heightCm &&
        targetWeightKgForChecks &&
        targetBodyFatPctForChecks !== undefined &&
        wristCm &&
        ankleCm
    ) {
        const targetLBM = targetWeightKgForChecks * (1 - (targetBodyFatPctForChecks / 100));
        const maxLBM = calculateCaseyButtMaxLBM(
            heightCm,
            wristCm,
            ankleCm,
            targetBodyFatPctForChecks,
        );
        
        if (targetLBM > maxLBM) {
            return {
                isRealistic: false,
                message: `Genetic limitation: Your goal exceeds the natural limit of ${maxLBM.toFixed(1)} kg LBM. Please lower your target weight.`,
                explanation: `Based on Dr. Casey Butt's bone-structure model, your maximum natural Lean Body Mass at ${targetBodyFatPctForChecks}% body fat is ${maxLBM.toFixed(1)} kg. Your goal of ${targetLBM.toFixed(1)} kg exceeds this biological limit. Please lower your target weight.`
            };
        }
    } 
    // If the user provided body fat percentage but not wrist/ankle measurements, we can still do a basic FFMI check
    else if (heightCm && targetWeightKgForChecks && targetBodyFatPctForChecks !== undefined) {
        const normalizedFfmi = calculateFFMI(
            heightCm,
            targetWeightKgForChecks,
            targetBodyFatPctForChecks,
        );
        
        if (normalizedFfmi > 25.5) {
            return {
                isRealistic: false,
                message: `FFMI of ${normalizedFfmi.toFixed(1)} is above natural limits.`,
                explanation: `Based on the FFMI calculation, your goal would result in an FFMI of ${normalizedFfmi.toFixed(1)}. An FFMI above 25 is generally considered unreachable naturally. Please lower your target weight or increase your target body fat percentage to set a more realistic goal.`
            };
        }
    }

    const maxGainPerMonth = getMaxGainPerMonth(trainingYears);
    
    const requiredMonths = requiredGainKg / maxGainPerMonth;
    const currentDate = new Date();
    const userPlannedMonths = calculateUserPlannedMonths(currentDate, targetDate);
    const realisticTargetDate = calculateRealisticTargetDate(currentDate, requiredMonths).toISOString().split('T')[0];

    return checkIfRealistic(requiredMonths, userPlannedMonths, realisticTargetDate);
}

module.exports.validateMuscleGainGoal = validateMuscleGainGoal;
module.exports.calculateCaseyButtMaxLBM = calculateCaseyButtMaxLBM;