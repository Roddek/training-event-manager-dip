
const {
    calculateUserPlannedMonths,
    calculateTargetDateByMonths,
    checkIfRealistic,
} = require('./helpers');

const TOLERANCE_MONTHS_BY_GAIN_RATE = {
    1.0: 3, // Beginner less than 1 year of training
    0.5: 2, // Intermediate 1-2 years of training
    0.25: 1, // Advanced 2-4 years of training
    0.1: 0.5, // Elite/Pro more than 4 years of training
};

const LYLE_GROWTH_RATE_REFERENCES = {
    BEGINNER: 1.0,
    INTERMEDIATE: 0.5,
    ADVANCED: 0.25,
    PRO_ELITE: 0.1,
};

function numericalDerivative(f, x, deltaX = 0.0001) {
    return (f(x + deltaX) - f(x - deltaX)) / (2 * deltaX);
}

function gompertz(t, A, B, k) {
    return A * Math.exp(-B * Math.exp(-k * t));
}

function gompertzGrowthRate(t, A, B, k, deltaX = 0.0001) {
    return numericalDerivative(
        (x) => gompertz(x, A, B, k),
        t,
        deltaX
    );
}

function getTrainingLevelByGrowthRate(growthRate) {
    if (growthRate >= LYLE_GROWTH_RATE_REFERENCES.INTERMEDIATE) return 'Beginner';
    if (growthRate >= LYLE_GROWTH_RATE_REFERENCES.ADVANCED) return 'Intermediate';
    if (growthRate >= LYLE_GROWTH_RATE_REFERENCES.PRO_ELITE) return 'Advanced';
    return 'Pro/Elite';
}

// FFMI (Fat-Free Mass Index) formula
function calculateNormalizedFFMI(weightKg, bodyFatPct, heightM) {
    const leanBodyMass = weightKg * (1 - (bodyFatPct / 100));
    const ffmi = leanBodyMass/(heightM * heightM);
    const normalizedFfmi = ffmi + 6.1 * (1.8 - heightM);
    return normalizedFfmi;
}

// Casey Butt formula for estimated maximum natural muscle mass potential
// Returns the MAXIMUM Lean Body Mass (kg) achievable naturally
function calculateMaxPossibleMuscleMass(heightCm, wristCm, ankleCm, bodyFatPct) {
    const term1 = Math.sqrt(wristCm) / 322.4;
    const term2 = Math.sqrt(ankleCm) / 241.9;
    const term3 = (bodyFatPct / 224) + 1;
    const maxLeanBodyMass = heightCm ** 1.5 * (term1 + term2) * term3;
    return maxLeanBodyMass;
}

// Maximum muscle gain per month (in kg) based on the Lyle McDonald model
function getMaxGainPerMonth(trainingYears) {
    if (trainingYears < 1) return 1.0;                          // Beginner
    if (trainingYears >= 1 && trainingYears <= 2) return 0.5;   // Intermediate
    if (trainingYears > 2 && trainingYears <= 4) return 0.25;   // Advanced
    return 0.1;                                                 // Elite/Pro
}

function calculateBodyComposition(
    currentWeightKg,
    currentBodyFatPct,
    targetWeightKg,
    targetFatPct
) {
    const currentFatMassKg = currentWeightKg * (currentBodyFatPct / 100);
    const currentLBMKg = currentWeightKg - currentFatMassKg;

    let targetBodyFatPct;
    let targetLBM;

    if (targetFatPct !== undefined && targetFatPct !== null) {
        targetBodyFatPct = targetFatPct;
        targetLBM = targetWeightKg * (1 - targetBodyFatPct / 100);
    } else {
        // Assume fat mass remains constant
        targetLBM = targetWeightKg - currentFatMassKg;
        targetBodyFatPct = (currentFatMassKg / targetWeightKg) * 100;
    }

    const requiredLBMGain = targetLBM - currentLBMKg;
    const targetFatMassKg = targetWeightKg - targetLBM;
    const fatMassChangeKg = targetFatMassKg - currentFatMassKg;

    return {
        targetLBM,
        targetBodyFatPct,
        requiredLBMGain,
        fatMassChangeKg
    };
}

function calculateMonthsToGainMuscle(targetDate, targetWeightKg, userProfile, targetFatPctByUser, useCurrentFatPctAsDefault = true) {
    const {
        heightCm = userProfile.height,
        weightKg = userProfile.weight,
        bodyFatPct = userProfile.currentBodyFatPct,
        wristCm = userProfile.wrist,
        ankleCm = userProfile.ankle,
        experienceAge = userProfile.experienceLevel,
    } = userProfile;
    const currentWeightKg = weightKg;
    const currentBodyFatPct = bodyFatPct;
    const trainingYears = experienceAge;

    let targetFatPct;

    if (targetFatPctByUser !== undefined && targetFatPctByUser !== null) {
        // 1. User explicitly provided a target BF
        targetFatPct = targetFatPctByUser;
    } else if (useCurrentFatPctAsDefault) {
        // 2. No target BF, use current BF
        targetFatPct = currentBodyFatPct;
    } else {
        // 3. No target BF, calculate it from constant fat mass assumption
        targetFatPct = undefined;
    }

    const { targetLBM, targetBodyFatPct, requiredLBMGain, fatMassChangeKg } = calculateBodyComposition(
        currentWeightKg,
        currentBodyFatPct,
        targetWeightKg,
        targetFatPct
    );

    if (requiredLBMGain <= 0) {
        return {
            isRealistic: false,
            message: 'The target does not require muscle mass gain.'
        };
    }

    let additionalInfo = fatMassChangeKg < 0 
        ? `Note that your target requires gaining muscle mass while losing approximately ${Math.abs(fatMassChangeKg).toFixed(1)} kg of fat. The estimated time only accounts for lean body mass gain and does not estimate the time required for fat loss.`
        : "";

    // Genetic guard clause - Casey Butt bone structure model check
    if (
        heightCm && 
        wristCm &&
        ankleCm &&
        targetBodyFatPct
    ) {
        // Casey-Butt formula to calculate the maximum possible muscle mass for the user
        const maxLBM = calculateMaxPossibleMuscleMass(heightCm, wristCm, ankleCm, targetBodyFatPct);

        // Allow a small tolerance range of 0.3 kg for rounding errors and minor discrepancies
        if (targetLBM > maxLBM + 0.3) {
            additionalInfo = `Based on Dr. Casey Butt's bone-structure model, your maximum natural Lean Body Mass at ${targetBodyFatPct}% body fat is ${maxLBM.toFixed(1)} kg. Your goal of ${targetLBM.toFixed(1)} kg exceeds this biological limit. Please lower your target weight.`;
            return {
                isRealistic: false,
                message: `Genetic limit exceeded: Max LBM ${maxLBM.toFixed(1)} kg at ${targetBodyFatPct}% body fat.`,
                additionalInfo: additionalInfo
            };
        }
    }
    // If the user provided height but not wrist/ankle measurements, we can still do a basic FFMI check
    else if (
        heightCm &&
        targetBodyFatPct
        && (wristCm === 0 || ankleCm === 0)
    ) {
        const normalizedFFMI = calculateNormalizedFFMI(targetWeightKg, targetBodyFatPct, heightCm / 100);
        
        if (normalizedFFMI > 25.5) {
            additionalInfo = `Based on the FFMI calculation, your goal would result in an FFMI of ${normalizedFFMI.toFixed(1)}. An FFMI above 25 is generally considered unreachable naturally. Please lower your target weight or increase your target body fat percentage to set a more realistic goal.`;
            return {
                isRealistic: false,
                message: `FFMI of ${normalizedFFMI.toFixed(1)} is above natural limits.`,
                additionalInfo: additionalInfo
            };
        } 
    }
    else {
        return {
            isRealistic: false,
            message: 'Insufficient data for genetic potential checks. Please provide at least height and body fat percentage on Profile screen.'
        };
    }

    const maxGainPerMonth = getMaxGainPerMonth(trainingYears);

    const requiredMonths = requiredLBMGain / maxGainPerMonth;
    const currentDate = new Date();
    const userPlannedMonths = calculateUserPlannedMonths(currentDate, targetDate);
    const realisticTargetDate = calculateTargetDateByMonths(requiredMonths).toISOString().split('T')[0];
    
    return checkIfRealistic(requiredMonths, userPlannedMonths, realisticTargetDate, TOLERANCE_MONTHS_BY_GAIN_RATE[maxGainPerMonth], additionalInfo);
}


module.exports = {
    LYLE_GROWTH_RATE_REFERENCES,
    numericalDerivative,
    gompertz,
    gompertzGrowthRate,
    getTrainingLevelByGrowthRate,
    calculateMonthsToGainMuscle
};
