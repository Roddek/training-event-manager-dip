export const CHARTS = {
    BAR: 'bar',
    PIE: 'pie',
    MUSCLE: 'muscle',
    FAT: 'fat',
    MEASUREMENT: 'measurement',
};

export const MEASUREMENT_TYPES = [
    { key: 'bodyFatPct', label: 'Body fat percentage', unit: '%' },
    { key: 'BMI', label: 'BMI', unit: '' },
    { key: 'musclePct', label: 'Muscle percentage', unit: '%' },
    { key: 'RM', label: 'RM', unit: '' },
    { key: 'weight', label: 'Weight', unit: 'kg' },
    { key: 'visceral', label: 'Visceral fat', unit: '' },
];

export const CHART_OPTIONS = [
    { key: CHARTS.BAR, label: 'Completed events', icon: 'bar-chart' },
    { key: CHARTS.PIE, label: 'Event distribution', icon: 'pie-chart' },
    { key: CHARTS.MUSCLE, label: 'Muscle gain', icon: 'trending-up' },
    { key: CHARTS.FAT, label: 'Fat loss', icon: 'trending-down' },
    { key: CHARTS.MEASUREMENT, label: 'Measurements', icon: 'monitor-weight' },
];

export const FAT_DATA = [
    { value: 92, label: 'W1' },
    { value: 87, label: 'W2' },
    { value: 81, label: 'W3' },
    { value: 76, label: 'W4' },
    { value: 72, label: 'W5' },
    { value: 68, label: 'W6' },
    { value: 65, label: 'W7' },
    { value: 62, label: 'W8' },
];
