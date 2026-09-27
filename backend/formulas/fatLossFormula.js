/**
 * Fat Loss Validation
 * Uses Alpert formula if body fat percentage is provided, otherwise falls back to Alan Aragon's rule of thumb.
 * Includes a Metabolic Guard Clause to prevent starvation diets.
 */


const {
    calculateUserPlannedMonths,
    calculateTargetDateByMonths,
    checkIfRealistic,
} = require('./helpers');

const AVERAGE_DAYS_PER_MONTH = 30.44;
const MS_PER_DAY = 1000 * 60 * 60 * 24;
// Approximate calories per kg of fat, used in Alpert's formula and metabolic calculations
const CALORIES_PER_KG_OF_FAT = 7700;

// Guard Clause: Prevents unrealistic weight loss plans that could lead to starvation diets.
// BMR (Basal Metabolic Rate) calculator 
const ACTIVITY_LEVELS = {
    0: 1.2,         // little or no exercise
    1: 1.375,  // 1-3 days/week light exercise/sports
    2: 1.55,// 4-5 days/week moderate exercise/sports
    3: 1.725,     // 6-7 days/week hard exercise/sports
    4: 1.9       // very hard exercise/sports & physical job or 2x training
};

// RMR (Resting Metabolic Rate) calculator (Mifflin-St Jeor)
function calculateRMR(weightKg, heightCm, ageYears, isMale) {
    // RMR (Mifflin-St Jeor)
    const rmr = (10 * weightKg) + (6.25 * heightCm) - (5 * ageYears);
    return isMale ? rmr + 5 : rmr - 161;
}

// TDEE (Total Daily Energy Expenditure) calculator
function calculateTDEE(rmr, activityMultiplier) {
    const tdee = rmr * activityMultiplier;
    return tdee;
}

// Calculates the number of days required to lose weight using Alan Aragon's rule of thumb
// https://zoe.com/learn/alan-aragon-and-sarah-fat-loss?utm_source=chatgpt.com&lead_id=791d28ed-3f3d-403d-b699-870b33efa5bd
function calculateDaysAlanAragon(weightToLoseKg, currentWeightKg) {
    const maxSafeWeeklyLossKg = currentWeightKg * 0.01; 
    const requiredWeeks = weightToLoseKg / maxSafeWeeklyLossKg;
    const approximateDays = Math.ceil(requiredWeeks * 7);

    return approximateDays;
}

// Calculates the number of days required to lose weight using Alpert's method
function calculateDaysAlpert(weightToLoseKg, currentWeightKg, currentBodyFatPct) {
    const currentFatMassKg = currentWeightKg * (currentBodyFatPct / 100);
    const maxDailyCalorieDeficit = currentFatMassKg * 69;
    const approximateDays = Math.ceil(weightToLoseKg / (maxDailyCalorieDeficit / CALORIES_PER_KG_OF_FAT));
    
    return approximateDays;
}

function calculateMonthsToLoseWeight(targetWeightKg, targetDate, userProfile) {
    const { heightCm, weightKg: currentWeightKg, ageYears, isMale, activityLevel } = userProfile;


    const weightToLoseKg = currentWeightKg - targetWeightKg;

    if (weightToLoseKg <= 0) {
        return { 
            isRealistic: true, 
            message: 'No weight loss required, your goal is already achieved!' 
        };
    }
    
    const currentDate = new Date();
    const userPlannedDays = (targetDate - currentDate) / MS_PER_DAY;

    if (userPlannedDays <= 0) {
        return {
            isRealistic: false,
            message: 'Target date must be in the future.'
        };
    }


    if (!heightCm || !ageYears || isMale === undefined || activityLevel === undefined || !Object.hasOwn(ACTIVITY_LEVELS, activityLevel)) {
        const missingFields = [];
        if (!heightCm) missingFields.push('Height');
        if (!ageYears) missingFields.push('Age');
        if (isMale === undefined) missingFields.push('Sex');
        if (activityLevel === undefined)  {
            missingFields.push('Activity Level')
        } else if (!Object.hasOwn(ACTIVITY_LEVELS, activityLevel)) {
            missingFields.push('Valid Activity Level (0-4)');
        }

        return {
            isRealistic: false,
            message: `Missing required user profile fields: ${missingFields.join(', ')}`
        };
    } else {
        const rmr = calculateRMR(currentWeightKg, heightCm, ageYears, isMale);
        const tdee = calculateTDEE(rmr, ACTIVITY_LEVELS[activityLevel]);

        const requiredDailyCalorieDeficit = (weightToLoseKg * CALORIES_PER_KG_OF_FAT) / userPlannedDays;
        const targetDailyCalorieIntake = tdee - requiredDailyCalorieDeficit;

        if (targetDailyCalorieIntake < rmr) {
            return {
                isRealistic: false,
                message: `Your planned daily calorie intake of ${Math.round(targetDailyCalorieIntake)} kcal is below your estimated RMR of ${Math.round(rmr)} kcal.`,
                explanation: 'This would likely lead to muscle loss, metabolic slowdown, and other health issues. Please consider a more gradual weight loss timeline.'
            };
        }

        
        // Different calculation methods based on the availability of body fat percentage
        let requiredMonths;
        if (userProfile.currentBodyFatPct !== undefined && userProfile.currentBodyFatPct > 0) {
            requiredMonths = calculateDaysAlpert(weightToLoseKg, currentWeightKg, userProfile.currentBodyFatPct) / AVERAGE_DAYS_PER_MONTH;
        } else {
            requiredMonths = calculateDaysAlanAragon(weightToLoseKg, currentWeightKg) / AVERAGE_DAYS_PER_MONTH;
        }
        
        const userPlannedMonths = userPlannedDays / AVERAGE_DAYS_PER_MONTH;
        const realisticTargetDate = calculateTargetDateByMonths(requiredMonths).toISOString().split('T')[0];

        return checkIfRealistic(requiredMonths, userPlannedMonths, realisticTargetDate);
    }
}

module.exports = {
    ACTIVITY_LEVELS,
    calculateMonthsToLoseWeight
};