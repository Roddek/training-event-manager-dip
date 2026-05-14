
const AVERAGE_DAYS_PER_MONTH = 30.44;
const MS_PER_DAY = 1000 * 60 * 60 * 24;
const MS_PER_MONTH = MS_PER_DAY * AVERAGE_DAYS_PER_MONTH;
// Tolerance in months to decide if a goal is "almost realistic" or "too pessimistic"
const TOLERANCE_MONTHS = 3;

module.exports.TOLERANCE_MONTHS = TOLERANCE_MONTHS;

function addDays(date, days) {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
}
module.exports.addDays = addDays;

function calculateUserPlannedMonths(currentDate, targetDate) {
    return (targetDate - currentDate) / MS_PER_MONTH;
}
module.exports.calculateUserPlannedMonths = calculateUserPlannedMonths;

function calculateRealisticTargetDate(currentDate, requiredMonths) {
    const requiredDays = Math.ceil(requiredMonths * AVERAGE_DAYS_PER_MONTH);
    return addDays(currentDate, requiredDays);
}
module.exports.calculateRealisticTargetDate = calculateRealisticTargetDate;

function checkIfRealistic(requiredMonths, userPlannedMonths, realisticTargetDate, toleranceMonths = TOLERANCE_MONTHS) {
    // Validation logic branches based on the required vs planned time
    if (userPlannedMonths < requiredMonths) {
        if ((requiredMonths - userPlannedMonths) <= toleranceMonths) {
            return {
                isRealistic: false,
                message: `your goal is almost realistic, you may need some more months let's target ${realisticTargetDate}`
            };
        }

        return {
            isRealistic: false,
            message: 'your goal is not realistic'
        };
    }

    // User left enough time, or perhaps too much time
    if ((userPlannedMonths - requiredMonths) >= toleranceMonths) {
        return {
            isRealistic: true,
            message: `your goal is realistic but too pessimistic, you could achieve it even sooner on ${realisticTargetDate}`
        };
    }

    return {
        isRealistic: true,
        message: 'your goal is realistic and well targeted'
    };
}
module.exports.checkIfRealistic = checkIfRealistic;