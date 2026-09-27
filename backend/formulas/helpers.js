
const AVERAGE_DAYS_PER_MONTH = 30.44;
const MS_PER_DAY = 1000 * 60 * 60 * 24;
const MS_PER_MONTH = MS_PER_DAY * AVERAGE_DAYS_PER_MONTH;
// Tolerance in months to decide if a goal is "almost realistic" or "too pessimistic"
const TOLERANCE_MONTHS = 3;

module.exports.TOLERANCE_MONTHS = TOLERANCE_MONTHS;

function addDays(days) {
    const currentDate = new Date();
    currentDate.setDate(currentDate.getDate() + days);
    return currentDate;
}
module.exports.addDays = addDays;

function calculateUserPlannedMonths(currentDate, targetDate) {
    return (targetDate - currentDate) / MS_PER_MONTH;
}
module.exports.calculateUserPlannedMonths = calculateUserPlannedMonths;

function calculateTargetDateByMonths(requiredMonths) {
    const requiredDays = Math.ceil(requiredMonths * AVERAGE_DAYS_PER_MONTH);
    return addDays(requiredDays);
}
module.exports.calculateTargetDateByMonths = calculateTargetDateByMonths;

function checkIfRealistic(requiredMonths, userPlannedMonths, realisticTargetDate, toleranceMonths = TOLERANCE_MONTHS, additionalInfo = "") {
    // Validation logic branches based on the required vs planned time
    if (userPlannedMonths < requiredMonths) {
        if ((requiredMonths - userPlannedMonths) <= toleranceMonths) {
            return {
                isRealistic: false,
                message: `Your goal is almost realistic, you may need some more time, let's target ${realisticTargetDate.replaceAll('-', '. ')}.`,
                additionalInfo: additionalInfo
            };
        }

        return {
            isRealistic: false,
            message: 'Your goal is not realistic based on your training level and target date.',
            additionalInfo: additionalInfo
        };
    }

    // User left enough time, or perhaps too much time
    if ((userPlannedMonths - requiredMonths) >= toleranceMonths) {
        return {
            isRealistic: true,
            message: `Your goal is realistic but too pessimistic, you could achieve it even sooner on ${realisticTargetDate.replaceAll('-', '. ')}.`,
            additionalInfo: additionalInfo
        };
    }

    return {
        isRealistic: true,
        message: 'Your goal is realistic and well targeted',
        additionalInfo: additionalInfo
    };
}
module.exports.checkIfRealistic = checkIfRealistic;