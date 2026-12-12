const {
    calculateCurrentLeanBodyMass,
    generateGompertzData,
} = require('../../formulas/gompertzPrediction');
const { calculateMaxPossibleMuscleMass } = require('../../formulas/muscleGainFormula');
const {
    generateWishnofskyData,
} = require('../../formulas/wishnofskyPrediction');

const PREDICTION_MONTHS = 48;

function failedPrediction(error) {
    return { data: [], error, parameters: null };
}

function getTrackStartDate(track) {
    return track.startDate || track._id.getTimestamp();
}

function getMusclePrediction(track, user) {
    if (!user) {
        return failedPrediction('Complete your profile to see muscle-growth prediction.');
    }

    const bodyFatPct = Number.isFinite(track.initialBodyFatPct)
        ? track.initialBodyFatPct
        : user.currentBodyFatPct;
    const requiredValues = [
        track.initialWeight,
        bodyFatPct,
        user.height,
        user.wrist,
        user.ankle,
        user.experienceLevel,
    ];

    if (!requiredValues.every(Number.isFinite)) {
        return failedPrediction(
            'Complete your body fat, height, wrist, ankle and training experience in your profile.',
        );
    }

    if (bodyFatPct < 0 || bodyFatPct >= 100) {
        return failedPrediction('Your body-fat percentage is invalid.');
    }

    try {
        const initialCurrentLBM = calculateCurrentLeanBodyMass(
            track.initialWeight,
            bodyFatPct,
        );
        const maxLBM = calculateMaxPossibleMuscleMass(
            user.height,
            user.wrist,
            user.ankle,
            bodyFatPct,
        );

        return {
            ...generateGompertzData({
                initialCurrentLBM,
                maxLBM,
                experienceLevel: user.experienceLevel,
                startDate: getTrackStartDate(track),
                months: PREDICTION_MONTHS,
                stepMonths: 1,
            }),
            error: null,
        };
    } catch (error) {
        return failedPrediction(error.message || 'Unable to calculate muscle-growth prediction.');
    }
}

function getFatPrediction(track, user) {
    if (!user) {
        return failedPrediction('Complete your profile to see fat-loss prediction.');
    }

    const bodyFatPct = Number.isFinite(track.initialBodyFatPct)
        ? track.initialBodyFatPct
        : user.currentBodyFatPct;
    const requiredValues = [
        track.initialWeight,
        bodyFatPct,
        user.height,
        user.age,
        user.activityLevel,
        user.dailyCalorieIntake,
    ];

    if (!requiredValues.every(Number.isFinite)) {
        return failedPrediction(
            'Enter an initial body weight and complete your body fat, height, age, activity level and daily calorie intake in your profile.',
        );
    }

    if (
        track.initialWeight <= 0 ||
        bodyFatPct <= 0 ||
        bodyFatPct >= 100 ||
        user.height <= 0 ||
        user.age <= 0 ||
        user.activityLevel <= 0 ||
        user.dailyCalorieIntake <= 0
    ) {
        return failedPrediction(
            'Your fat-loss prediction inputs must be greater than zero, and body-fat percentage must be between 0 and 100.',
        );
    }

    try {
        const { data, parameters } = generateWishnofskyData({
            initialWeightKg: track.initialWeight,
            currentBodyFatPct: bodyFatPct,
            heightCm: user.height,
            ageYears: user.age,
            isMale: user.isMale !== false,
            activityMultiplier: user.activityLevel,
            dailyCalorieIntake: user.dailyCalorieIntake,
            startDate: getTrackStartDate(track),
            months: PREDICTION_MONTHS,
            stepDays: 7,
        });

        return {
            data,
            parameters,
            error: null,
        };
    } catch (error) {
        return failedPrediction(error.message || 'Unable to calculate fat-loss prediction.');
    }
}

function getTrackPrediction(track, user) {
    if (track.chartType === 'muscle') {
        return getMusclePrediction(track, user);
    }
    if (track.chartType === 'fat') {
        return getFatPrediction(track, user);
    }
    return null;
}

module.exports = getTrackPrediction;
