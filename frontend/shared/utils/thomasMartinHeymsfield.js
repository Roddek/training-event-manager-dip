const KCAL_PER_KG = 7700;
const DEFAULTS = {
  metabolicAdaptation: 0,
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

export function generateThomasMartinHeymsfieldData({
  initialWeightKg,
  currentBodyFatPct,
  ageYears,
  isMale,
  activityMultiplier,
  dailyCalorieIntake,
  startDate = new Date(),
  months = 12,
  stepDays = 7,
  metabolicAdaptation = DEFAULTS.metabolicAdaptation,
}) {
  assertPositive('initialWeightKg', initialWeightKg);
  assertRange('currentBodyFatPct', currentBodyFatPct, 0, 100);
  assertPositive('ageYears', ageYears);
  assertPositive('activityMultiplier', activityMultiplier);
  assertPositive('dailyCalorieIntake', dailyCalorieIntake);
  assertPositive('months', months);
  assertPositive('stepDays', stepDays);
  assertRange('metabolicAdaptation', metabolicAdaptation, 0, 1);

  const start = getDate(startDate, 'startDate');
  const initialFatMassKg = initialWeightKg * currentBodyFatPct / 100;

  if (initialFatMassKg <= 0) {
    throw new Error(
      'The model requires a positive initial fat mass. Body-fat percentage must be greater than zero.',
    );
  }

  const initialRmr = calculateRestingMetabolicRate({
    weightKg: initialWeightKg,
    ageYears,
    isMale,
    metabolicAdaptation,
  });
  const initialTdee = initialRmr * activityMultiplier;
  const dailyCalorieDeficit = initialTdee - dailyCalorieIntake;
  const initialFfmKg = initialWeightKg - initialFatMassKg;

  const parameters = {
    initialWeightKg,
    initialFatMassKg,
    initialFfmKg,
    dailyCalorieIntake,
    dailyCalorieDeficit,
    initialRmr,
    initialTdee,
    initialEnergyExpenditure: initialTdee,
    initialEnergyBalance: -dailyCalorieDeficit,
    metabolicAdaptation,
    stepDays,
    months,
  };

  if (dailyCalorieDeficit <= 0) {
    throw new Error(
      'A positive daily calorie deficit is required to predict weight loss.',
    );
  }

  const totalDays = Math.round(months * 365.2425 / 12);
  const data = [];

  for (let day = 0; day <= totalDays; day += 1) {
    if (day % stepDays === 0 || day === totalDays) {
      const date = addDays(start, day);
      const weightLossKg = dailyCalorieDeficit * day / KCAL_PER_KG;
      const weightKg = initialWeightKg - weightLossKg;
      const fatMassKg = Math.max(0, weightKg - initialFfmKg);

      data.push({
        label: day === totalDays ? '' : getMonthLabel(date),
        date: date.toISOString(),
        day,
        value: weightKg,
        weightKg,
        fatMassKg,
        ffmKg: initialFfmKg,
      });
    }
  }

  return { data, parameters };
}

export const generateWeightLossPrediction =
  generateThomasMartinHeymsfieldData;
