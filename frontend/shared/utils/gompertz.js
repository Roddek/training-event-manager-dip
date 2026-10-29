function calculateMaxPossibleMuscleMass(heightCm, wristCm, ankleCm, bodyFatPct) {
    const term1 = Math.sqrt(wristCm) / 322.4;
    const term2 = Math.sqrt(ankleCm) / 241.9;
    const term3 = bodyFatPct / 224 + 1;

    return heightCm ** 1.5 * (term1 + term2) * term3;
}

function calculateCurrentLeanBodyMass(weightKg, bodyFatPct) {
    const currentFatMassKg = weightKg * (bodyFatPct / 100);
    return weightKg - currentFatMassKg;
}

const GAIN_RATE_BY_EXPERIENCE = {
    1: 1.0, // Beginner
    2: 0.5, // Intermediate
    3: 0.25, // Advanced
    4: 0.1, // Elite/Pro
};

const MONTH_NAMES = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
];

function getMaxGainPerMonth(experienceLevel) {
    const rate = GAIN_RATE_BY_EXPERIENCE[experienceLevel];

    if (rate === undefined) {
        throw new Error('Invalid experience level.');
    }

    return rate;
}

function gompertz(t, maxLBM, b, k) {
    return maxLBM * Math.exp(-b * Math.exp(-k * t));
}

function calculateMonthPosition(date, startDate) {
    const measurementDate = new Date(date);
    const trackStartDate = new Date(startDate);

    if (
        Number.isNaN(measurementDate.getTime()) ||
        Number.isNaN(trackStartDate.getTime())
    ) {
        return 0;
    }

    const measurementYear = measurementDate.getUTCFullYear();
    const measurementMonth = measurementDate.getUTCMonth();
    const startYear = trackStartDate.getUTCFullYear();
    const startMonth = trackStartDate.getUTCMonth();
    const wholeMonths =
        (measurementYear - startYear) * 12 + measurementMonth - startMonth;
    const daysInMonth = new Date(Date.UTC(measurementYear, measurementMonth + 1, 0)).getUTCDate();
    const dayFraction = (measurementDate.getUTCDate() - 1) / daysInMonth;

    return wholeMonths + dayFraction;
}

function generateGompertzData({
    initialCurrentLBM,
    maxLBM,
    experienceLevel,
    startDate,
    months = 12,
    stepMonths = 1,
}) {
    if (![initialCurrentLBM, maxLBM, experienceLevel, months, stepMonths].every(Number.isFinite)) {
        throw new Error('Gompertz parameters must be finite numbers.');
    }

    if (initialCurrentLBM <= 0 || maxLBM <= initialCurrentLBM) {
        throw new Error('Current LBM must be positive and below maximum LBM.');
    }

    const b = Math.log(maxLBM / initialCurrentLBM);
    // The start growth rate is M'(0) = initialCurrentLBM * b * k.
    // the start growing rate is the maximum gain per month based on experience level
    const r0 = getMaxGainPerMonth(experienceLevel);

    // Therefore: k = r0 / (initialCurrentLBM * b)
    const k = r0 / (initialCurrentLBM * b);

    const data = [];
    const currentMonth = startDate ? new Date(startDate).getMonth() : new Date().getMonth();

    for (let i = 0; i <= Math.floor(months / stepMonths); i++) {
        const month = i * stepMonths;
        const monthIndex = (currentMonth + Math.floor(month)) % 12;
        let monthName = MONTH_NAMES[monthIndex];

        if (months !== 6) {
            let divider = 1;

            if (months === 12) {
                divider = 2;
            } else if (months === 24) {
                divider = 3;
            } else if (months === 36) {
                divider = 4;
            } else if (months === 48) {
                divider = 6;
            }

            monthName = i === 0 || i % divider === 0 ? MONTH_NAMES[monthIndex] : '';
        }

        data.push({
            label: monthName,
            monthName: MONTH_NAMES[monthIndex],
            value: gompertz(month, maxLBM, b, k),
        });
    }

    return {
        data: data.map((point, index) =>
            index === data.length - 1 ? { ...point, label: '' } : point,
        ),
        parameters: {
            initialCurrentLBM,
            maxLBM,
            b,
            k,
            r0,
            currentGrowthRate: initialCurrentLBM * b * k,
        },
    };
}

export {
    calculateCurrentLeanBodyMass,
    calculateMaxPossibleMuscleMass,
    calculateMonthPosition,
    generateGompertzData,
};
