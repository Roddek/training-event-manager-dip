export function calculateCurrentLeanBodyMass(weightKg, bodyFatPct) {
    return weightKg * (1 - bodyFatPct / 100);
}

export function calculateMonthPosition(date, startDate) {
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
