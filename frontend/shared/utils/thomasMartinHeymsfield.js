
const DAYS_PER_YEAR = 365;
const KCAL_PER_KG_FAT = 9500;
const KCAL_PER_KG_FFM = 1100;

const DEFAULTS = {
  ditFraction: 0.075,
  spaResponseFraction: 0.56,
  baselineSpaFraction: 0.326,
  metabolicAdaptation: 0,
  stepDays: 1,
};

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export function calculateRestingMetabolicRate({
  weightKg,
  ageYears,
  isMale,
  metabolicAdaptation = DEFAULTS.metabolicAdaptation,
}) {
  assertPositive('weightKg', weightKg);
  assertPositive('ageYears', ageYears);
  assertRange('metabolicAdaptation', metabolicAdaptation, 0, 1);

  const a = isMale ? 293 : 248;
  const p = isMale ? 0.4330 : 0.4356;
  const y = isMale ? 5.92 : 5.09;

  const rawRmr = a * Math.pow(weightKg, p) - y * ageYears;
  return (1 - metabolicAdaptation) * rawRmr;
}

export function calculatePredictedFFM({
  fatMassKg,
  ageYears,
  heightCm,
  isMale,
}) {
  assertNonNegative('fatMassKg', fatMassKg);
  assertPositive('ageYears', ageYears);
  assertPositive('heightCm', heightCm);

  const F = fatMassKg;
  const A = ageYears;
  const H = heightCm;

  if (isMale) {
    return (
      -71.7
      + 3.6 * F
      - 0.04 * A
      + 0.7 * H
      - 0.002 * F * A
      - 0.01 * F * H
      + 0.00003 * F ** 2 * A
      - 0.07 * F ** 2
      + 0.0006 * F ** 3
      - 0.000002 * F ** 4
      + 0.0003 * F ** 2 * H
      - 0.000002 * F ** 3 * H
    );
  }

  return (
    -72.1
    + 2.5 * F
    - 0.04 * A
    + 0.7 * H
    - 0.002 * A
    - 0.01 * F * H
    - 0.04 * F ** 2
    + 0.00003 * F ** 2 * A
    + 0.0000004 * F ** 4
    + 0.0002 * F ** 3
    + 0.0003 * F ** 2 * H
    - 0.000002 * F ** 3 * H
  );
}

function calculateFFMSlope({
  fatMassKg,
  ageYears,
  heightCm,
  isMale,
}) {
  const h = 0.001;
  const lowerFat = Math.max(0, fatMassKg - h);
  const upperFat = fatMassKg + h;

  const lower = calculatePredictedFFM({
    fatMassKg: lowerFat,
    ageYears,
    heightCm,
    isMale,
  });

  const upper = calculatePredictedFFM({
    fatMassKg: upperFat,
    ageYears,
    heightCm,
    isMale,
  });

  return (upper - lower) / (upperFat - lowerFat);
}

function assertFinite(name, value) {
  if (!Number.isFinite(value)) {
    throw new Error(`${name} must be a finite number.`);
  }
}

function assertPositive(name, value) {
  assertFinite(name, value);
  if (value <= 0) {
    throw new Error(`${name} must be greater than zero.`);
  }
}

function assertNonNegative(name, value) {
  assertFinite(name, value);
  if (value < 0) {
    throw new Error(`${name} must be non-negative.`);
  }
}

function assertRange(name, value, min, max) {
  assertFinite(name, value);
  if (value < min || value > max) {
    throw new Error(`${name} must be between ${min} and ${max}.`);
  }
}

function getDate(value, name) {
  const date = value instanceof Date ? new Date(value) : new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error(`${name} must be a valid date.`);
  }

  return date;
}

function addDays(date, days) {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

function getMonthLabel(date) {
  return MONTH_NAMES[date.getUTCMonth()];
}

function calculateTotalDailyEnergyExpenditure({
  weightKg,
  ageYears,
  isMale,
  activityMultiplier,
  metabolicAdaptation,
}) {
  const rmr = calculateRestingMetabolicRate({
    weightKg,
    ageYears,
    isMale,
    metabolicAdaptation,
  });

  return {
    rmr,
    tdee: rmr * activityMultiplier,
  };
}

function initializeEnergyExpenditure({
  initialWeightKg,
  ageYears,
  isMale,
  activityMultiplier,
  metabolicAdaptation,
  ditFraction,
  baselineSpaFraction,
}) {
  const { rmr, tdee } = calculateTotalDailyEnergyExpenditure({
    weightKg: initialWeightKg,
    ageYears,
    isMale,
    activityMultiplier,
    metabolicAdaptation,
  });

  const dit = ditFraction * tdee;
  const spa = baselineSpaFraction * tdee;
  const pa = Math.max(0, tdee - rmr - dit - spa);

  return {
    initialRmr: rmr,
    initialTdee: tdee,
    initialDit: dit,
    initialSpa: spa,
    initialPa: pa,
    paPerKg: pa / initialWeightKg,
  };
}

function createCalibratedFFM({
  initialFatMassKg,
  initialFfmKg,
  initialAgeYears,
  heightCm,
  isMale,
}) {
  const rawInitialFfm = calculatePredictedFFM({
    fatMassKg: initialFatMassKg,
    ageYears: initialAgeYears,
    heightCm,
    isMale,
  });

  const offset = initialFfmKg - rawInitialFfm;

  return (fatMassKg, ageYears) => (
    calculatePredictedFFM({
      fatMassKg,
      ageYears,
      heightCm,
      isMale,
    }) + offset
  );
}

function calculateDailyExpenditure({
  fatMassKg,
  ffmKg,
  ageYears,
  initialWeightKg,
  intakeKcal,
  isMale,
  activityMultiplier,
  metabolicAdaptation,
  ditFraction,
  spaResponseFraction,
  baselineSpa,
  initialTdee,
  paPerKg,
}) {
  const weightKg = fatMassKg + ffmKg;

  const rmr = calculateRestingMetabolicRate({
    weightKg,
    ageYears,
    isMale,
    metabolicAdaptation,
  });

  const dit = ditFraction * intakeKcal;
  const pa = paPerKg * weightKg;

  // SPA = SPA0 + s * (E - E0)
  // E = RMR + DIT + PA + SPA
  // E * (1-s) = RMR + DIT + PA + SPA0 - s*E0
  const spaResponse = spaResponseFraction;

  const spa = (
    rmr
    + dit
    + pa
    + baselineSpa
    - spaResponse * initialTdee
  ) / (1 - spaResponse);

  const totalExpenditure = rmr + dit + pa + spa;

  return {
    weightKg,
    rmr,
    dit,
    pa,
    spa,
    totalExpenditure,
    energyBalance: intakeKcal - totalExpenditure,
  };
}

function calculateFatMassDerivative({
  fatMassKg,
  ageYears,
  heightCm,
  isMale,
  intakeKcal,
  initialWeightKg,
  activityMultiplier,
  metabolicAdaptation,
  ditFraction,
  spaResponseFraction,
  baselineSpa,
  initialTdee,
  paPerKg,
  calibratedFFM,
}) {
    if (fatMassKg <= 0) {
    return 0;
  }
  const ffmKg = calibratedFFM(fatMassKg, ageYears);

  const expenditure = calculateDailyExpenditure({
    fatMassKg,
    ffmKg,
    ageYears,
    initialWeightKg,
    intakeKcal,
    isMale,
    activityMultiplier,
    metabolicAdaptation,
    ditFraction,
    spaResponseFraction,
    baselineSpa,
    initialTdee,
    paPerKg,
  });

  const ffmSlope = calculateFFMSlope({
    fatMassKg,
    ageYears,
    heightCm,
    isMale,
  });

  const effectiveEnergyDensity =
    KCAL_PER_KG_FAT + KCAL_PER_KG_FFM * ffmSlope;

  if (!Number.isFinite(effectiveEnergyDensity) || effectiveEnergyDensity <= 0) {
    throw new Error(
      'The model produced an invalid effective energy density. Check the input data.',
    );
  }

  return expenditure.energyBalance / effectiveEnergyDensity;
}

function integrateOneDay(fatMassKg, context, dayIndex) {
  const ageYears = context.ageYears + dayIndex / DAYS_PER_YEAR;

  const derivative = (fatMass, dayFraction) =>
    calculateFatMassDerivative({
      ...context,
      fatMassKg: fatMass,
      ageYears: context.ageYears
        + (dayIndex + dayFraction) / DAYS_PER_YEAR,
    });

  const k1 = derivative(fatMassKg, 0);
  const k2 = derivative(fatMassKg + 0.5 * k1, 0.5);
  const k3 = derivative(fatMassKg + 0.5 * k2, 0.5);
  const k4 = derivative(fatMassKg + k3, 1);

  const nextFatMass = fatMassKg + (k1 + 2 * k2 + 2 * k3 + k4) / 6;

  return Math.max(0, nextFatMass);
}

export function generateThomasMartinHeymsfieldData({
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
  ditFraction = DEFAULTS.ditFraction,
  spaResponseFraction = DEFAULTS.spaResponseFraction,
  baselineSpaFraction = DEFAULTS.baselineSpaFraction,
  metabolicAdaptation = DEFAULTS.metabolicAdaptation,
}) {
  assertPositive('initialWeightKg', initialWeightKg);
  assertRange('currentBodyFatPct', currentBodyFatPct, 0, 100);
  assertPositive('heightCm', heightCm);
  assertPositive('ageYears', ageYears);
  assertPositive('activityMultiplier', activityMultiplier);
  assertPositive('dailyCalorieIntake', dailyCalorieIntake);
  assertPositive('months', months);
  assertPositive('stepDays', stepDays);
  assertRange('ditFraction', ditFraction, 0, 1);
  assertRange('spaResponseFraction', spaResponseFraction, 0, 0.99);
  assertRange('baselineSpaFraction', baselineSpaFraction, 0, 1);
  assertRange('metabolicAdaptation', metabolicAdaptation, 0, 1);

  const start = getDate(startDate, 'startDate');

  const initialFatMassKg =
    initialWeightKg * currentBodyFatPct / 100;

  const initialFfmKg = initialWeightKg - initialFatMassKg;

  if (initialFatMassKg <= 0) {
    throw new Error(
      'The model requires a positive initial fat mass. Body-fat percentage must be greater than zero.',
    );
  }

  const energy = initializeEnergyExpenditure({
    initialWeightKg,
    ageYears,
    isMale,
    activityMultiplier,
    metabolicAdaptation,
    ditFraction,
    baselineSpaFraction,
  });

  const calibratedFFM = createCalibratedFFM({
    initialFatMassKg,
    initialFfmKg,
    initialAgeYears: ageYears,
    heightCm,
    isMale,
  });

  const context = {
    ageYears,
    heightCm,
    isMale,
    initialWeightKg,
    activityMultiplier,
    intakeKcal: dailyCalorieIntake,
    metabolicAdaptation,
    ditFraction,
    spaResponseFraction,
    baselineSpa: energy.initialSpa,
    initialTdee: energy.initialTdee,
    paPerKg: energy.paPerKg,
    calibratedFFM,
  };

  const totalDays = Math.round(months * 365.2425 / 12);
  const data = [];
  let fatMassKg = initialFatMassKg;

  for (let day = 0; day <= totalDays; day += 1) {
    if (day % stepDays === 0 || day === totalDays) {
      const date = addDays(start, day);
      const ageAtDay = ageYears + day / DAYS_PER_YEAR;
      const ffmKg = calibratedFFM(fatMassKg, ageAtDay);
      const weightKg = fatMassKg + ffmKg;

      data.push({
        label: day === totalDays ? '' : getMonthLabel(date),
        date: date.toISOString(),
        day,
        value: weightKg,
        weightKg,
        fatMassKg,
        ffmKg,
      });
    }

    if (day < totalDays) {
      fatMassKg = integrateOneDay(fatMassKg, context, day);
    }
  }

  const initialEnergy = calculateDailyExpenditure({
    fatMassKg: initialFatMassKg,
    ffmKg: initialFfmKg,
    ageYears,
    initialWeightKg,
    intakeKcal: dailyCalorieIntake,
    isMale,
    activityMultiplier,
    metabolicAdaptation,
    ditFraction,
    spaResponseFraction,
    baselineSpa: energy.initialSpa,
    initialTdee: energy.initialTdee,
    paPerKg: energy.paPerKg,
  });

  return {
    data,
    parameters: {
      initialWeightKg,
      initialFatMassKg,
      initialFfmKg,
      dailyCalorieIntake,
      initialRmr: energy.initialRmr,
      initialTdee: energy.initialTdee,
      initialEnergyExpenditure: initialEnergy.totalExpenditure,
      initialEnergyBalance: initialEnergy.energyBalance,
      ditFraction,
      spaResponseFraction,
      baselineSpaFraction,
      metabolicAdaptation,
      stepDays,
      months,
    },
  };
}

export const generateWeightLossPrediction =
  generateThomasMartinHeymsfieldData;
