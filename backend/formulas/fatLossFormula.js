/**
 * Fat Loss Validation
 * Uses Alpert formula if body fat percentage is provided, otherwise falls back to Alan Aragon's rule of thumb.
 * Includes a Metabolic Guard Clause to prevent starvation diets.
 */

const {
    calculateUserPlannedMonths,
    calculateRealisticTargetDate,
    checkIfRealistic,
} = require('./helpers');

const AVERAGE_DAYS_PER_MONTH = 30.44;
const MS_PER_DAY = 1000 * 60 * 60 * 24;
// Approximate calories per kg of fat, used in Alpert's formula and metabolic calculations
const CALORIES_PER_KG_OF_FAT = 7700;

// BMR (Basal Metabolic Rate) calculator 
const ActivityLevel = {
    SEDENTARY: 1.2,         // little or no exercise
    LIGHTLY_ACTIVE: 1.375,  // 1-3 days/week light exercise/sports
    MODERATELY_ACTIVE: 1.55,// 3-5 days/week moderate exercise/sports
    VERY_ACTIVE: 1.725,     // 6-7 days/week hard exercise/sports
    EXTRA_ACTIVE: 1.9       // very hard exercise/sports & physical job or 2x training
};

// RMR (Resting Metabolic Rate) calculator (Mifflin-St Jeor)
function calculateRMR(weightKg, heightCm, ageYears, isMale) {
    // RMR (Mifflin-St Jeor)
    let rmr = (10 * weightKg) + (6.25 * heightCm) - (5 * ageYears);
    return isMale ? rmr + 5 : rmr - 161;
}

// TDEE (Total Daily Energy Expenditure) calculator
function calculateTDEE(rmr, activityMultiplier) {
    let tdee = rmr * activityMultiplier;
    return Math.round(tdee);
}

function calculateMonthsWithAragon(currentWeightKg, weightToLoseKg) {
    const maxSafeWeeklyLossKg = currentWeightKg * 0.01; 
    const requiredWeeks = weightToLoseKg / maxSafeWeeklyLossKg;
    const requiredDays = Math.ceil(requiredWeeks * 7);
    
    return requiredDays / AVERAGE_DAYS_PER_MONTH;
}

function calculateMonthsWithAlpert(currentWeightKg, currentBodyFatPct, weightToLoseKg) {
    const currentFatMassKg = currentWeightKg * (currentBodyFatPct / 100);
    const maxDailyEnergyDeficitFromFat = currentFatMassKg * 69;
    const maxFatLossPerDayKg = maxDailyEnergyDeficitFromFat / CALORIES_PER_KG_OF_FAT;
    const requiredDays = Math.ceil(weightToLoseKg / maxFatLossPerDayKg);
    
    return requiredDays / AVERAGE_DAYS_PER_MONTH;
}

/**
 * Validates the realism of the planned weight loss.
 * @param {number} currentWeightKg - Current body weight in kg.
 * @param {number} targetWeightKg - Target body weight in kg.
 * @param {Date} targetDate - The user's target date to achieve the goal.
 * @param {Object} userProfile - Holds optional extra data: { currentBodyFatPct, heightCm, ageYears, isMale, activityLevel }
 * @returns {Object} { isRealistic: boolean, message: string }
 */
function validateWeightLossGoal(currentWeightKg, targetWeightKg, targetDate, userProfile = {}) {
    const weightToLoseKg = currentWeightKg - targetWeightKg;

    if (weightToLoseKg <= 0) {
        return { 
            isRealistic: true, 
            message: 'No weight loss required, your goal is already achieved!' 
        };
    }

    const currentDate = new Date();
    const userPlannedDays = (targetDate - currentDate) / MS_PER_DAY;
    const { heightCm, ageYears, isMale, activityLevel } = userProfile;

    // Metabolic guard clause (starvation prevention)
    if (heightCm && ageYears && activityLevel && userPlannedDays > 0) {
        const rmr = calculateRMR(currentWeightKg, heightCm, ageYears, isMale);
        const tdee = calculateTDEE(rmr, activityLevel);
        
        // Calculate the required daily calorie deficit to reach the goal in the planned time.
        const requiredDailyDeficit = (weightToLoseKg * CALORIES_PER_KG_OF_FAT) / userPlannedDays;
        const plannedDailyIntake = tdee - requiredDailyDeficit;

        // If the planned daily intake is less than the RMR, it's dangerous / starvation
        if (plannedDailyIntake < rmr) {
            return {
                isRealistic: false,
                message: `Your planned daily calorie intake of ${Math.round(plannedDailyIntake)} kcal is below your estimated RMR of ${Math.round(rmr)} kcal.`,
                explanation: 'This would likely lead to muscle loss, metabolic slowdown, and other health issues. Please consider a more gradual weight loss timeline.'
            };
        }
    }

    // Different calculation methods based on the availability of body fat percentage
    let requiredMonths;
    if (userProfile.currentBodyFatPct !== undefined && userProfile.currentBodyFatPct > 0) {
        requiredMonths = calculateMonthsWithAlpert(currentWeightKg, userProfile.currentBodyFatPct, weightToLoseKg);
    } else {
        requiredMonths = calculateMonthsWithAragon(currentWeightKg, weightToLoseKg);
    }

    const userPlannedMonths = calculateUserPlannedMonths(currentDate, targetDate);
    const realisticTargetDate = calculateRealisticTargetDate(currentDate, requiredMonths).toISOString().split('T')[0];

    return checkIfRealistic(requiredMonths, userPlannedMonths, realisticTargetDate);
}

module.exports = {
    ActivityLevel,
    validateWeightLossGoal
};