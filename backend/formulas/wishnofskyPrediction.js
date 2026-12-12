const {
    calculateRMR,
    calculateTDEE,
} = require('./fatLossFormula');

const KCAL_PER_KG = 7700;
const MS_PER_DAY = 1000 * 60 * 60 * 24;
const MONTH_NAMES = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function createPoint(day, startDate, weightKg, initialFfmKg, totalDays) {
    const date = new Date(startDate.getTime() + day * MS_PER_DAY);

    return {
        label: day === totalDays ? '' : MONTH_NAMES[date.getUTCMonth()],
        date: date.toISOString(),
        day,
        value: weightKg,
        weightKg,
        fatMassKg: Math.max(0, weightKg - initialFfmKg),
        ffmKg: initialFfmKg,
    };
}

function generateWishnofskyData({
    initialWeightKg,
    currentBodyFatPct,
    heightCm,
    ageYears,
    isMale,
    activityMultiplier,
    dailyCalorieIntake,
    startDate = new Date(),
    months = 12,
    stepDays = 7,
}) {
    const totalDays = Math.round(months * 365 / 12);
    const start = new Date(startDate);
    const initialFfmKg = initialWeightKg * (1 - currentBodyFatPct / 100);
    let weightKg = initialWeightKg;
    let rmr = calculateRMR(weightKg, heightCm, ageYears, isMale);
    let tdee = calculateTDEE(rmr, activityMultiplier);
    let dailyCalorieDeficit = tdee - dailyCalorieIntake;
    const initialRmr = rmr;
    const initialTdee = tdee;
    const initialDailyCalorieDeficit = dailyCalorieDeficit;
    const data = [];
    let day = 0;

    if (dailyCalorieDeficit > 0) {
        data.push(createPoint(day, start, weightKg, initialFfmKg, totalDays));

        while (day < totalDays) {
            const weightChangeKg = dailyCalorieDeficit / KCAL_PER_KG;
            const nextWeightKg = Math.max(initialFfmKg, weightKg - weightChangeKg);
            const reachedFatFreeMass = nextWeightKg <= initialFfmKg;

            weightKg = nextWeightKg;
            day += 1;
            rmr = calculateRMR(weightKg, heightCm, ageYears, isMale);
            tdee = calculateTDEE(rmr, activityMultiplier);
            dailyCalorieDeficit = tdee - dailyCalorieIntake;

            const deficitEnded = dailyCalorieDeficit <= 0;
            if (
                day % stepDays === 0 ||
                day === totalDays ||
                reachedFatFreeMass ||
                deficitEnded
            ) {
                data.push(createPoint(day, start, weightKg, initialFfmKg, totalDays));
            }
            if (reachedFatFreeMass || deficitEnded) {
                break;
            }
        }
    }

    return {
        data,
        parameters: {
            initialWeightKg,
            initialFfmKg,
            dailyCalorieIntake,
            initialRmr,
            initialTdee,
            initialEnergyExpenditure: initialTdee,
            initialEnergyBalance: dailyCalorieIntake - initialTdee,
            dailyCalorieDeficit: initialDailyCalorieDeficit,
            finalRmr: rmr,
            finalTdee: tdee,
            finalDailyCalorieDeficit: dailyCalorieDeficit,
            stepDays,
            months,
        },
    };
}

module.exports = { generateWishnofskyData };
