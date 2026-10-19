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

function generateGompertzData({
    currentLBM,
    maxLBM,
    experienceLevel,
    months = 12,
    stepMonths = 1,
}) {
    if (![currentLBM, maxLBM, experienceLevel, months, stepMonths].every(Number.isFinite)) {
        throw new Error('Gompertz parameters must be finite numbers.');
    }

    if (currentLBM <= 0 || maxLBM <= currentLBM) {
        throw new Error('Current LBM must be positive and below maximum LBM.');
    }

    if (experienceLevel < 0 || months < 0 || stepMonths <= 0) {
        throw new Error('Invalid training years or chart time range.');
    }

    const b = -Math.log(currentLBM / maxLBM);
    const maxGainPerMonth = getMaxGainPerMonth(experienceLevel);

    // A Lyle-értéket a Gompertz-görbe maximális
    // pillanatnyi növekedési sebességének tekintjük.
    const k = (Math.E * maxGainPerMonth) / maxLBM;

    const data = [];
    const currentMonth = new Date().getMonth();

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
        console.log(`data value: ${data[i].value}`);
        //console.log(`fixed data value: ${data[i].value.toFixed(1)}`);
    }

    return {
        data:
            data.map((point, index) =>
                      index === data.length - 1 ? { ...point, label: '' } : point,
                  ),
        parameters: {
            currentLBM,
            maxLBM,
            b,
            k,
            maxGainPerMonth,
            currentGrowthRate: currentLBM * b * k,
        },
    };
}

export { calculateCurrentLeanBodyMass, calculateMaxPossibleMuscleMass, generateGompertzData };
