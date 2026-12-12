const GAIN_RATE_BY_EXPERIENCE = {
    1: 1.0,
    2: 0.5,
    3: 0.25,
    4: 0.1,
};

function calculateCurrentLeanBodyMass(weightKg, bodyFatPct) {
    return weightKg * (1 - bodyFatPct / 100);
}

function gompertz(t, maxLBM, b, k) {
    return maxLBM * Math.exp(-b * Math.exp(-k * t));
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

    const r0 = GAIN_RATE_BY_EXPERIENCE[experienceLevel];
    if (r0 === undefined) {
        throw new Error('Invalid experience level.');
    }

    if (months <= 0 || stepMonths <= 0) {
        throw new Error('Months and stepMonths must be greater than zero.');
    }

    const b = Math.log(maxLBM / initialCurrentLBM);
    const k = r0 / (initialCurrentLBM * b);
    const start = startDate ? new Date(startDate) : new Date();

    if (Number.isNaN(start.getTime())) {
        throw new Error('startDate must be a valid date.');
    }

    const data = [];

    for (let month = 0; month <= months; month += stepMonths) {
        data.push({
            month,
            value: gompertz(month, maxLBM, b, k),
        });
    }

    return {
        data,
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

module.exports = {
    calculateCurrentLeanBodyMass,
    generateGompertzData,
};
