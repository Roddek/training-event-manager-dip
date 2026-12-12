const LABEL_INTERVAL_BY_MONTHS = {
    6: 1,
    12: 2,
    24: 3,
    36: 4,
    48: 6,
};

const MONTH_NAMES = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export function getGompertzChartData(data, months, startDate) {
    const visibleData = data.filter((point) => point.month <= months);
    const labelInterval = LABEL_INTERVAL_BY_MONTHS[months] || 1;
    const start = new Date(startDate);
    const startMonth = Number.isNaN(start.getTime()) ? 0 : start.getUTCMonth();

    return visibleData.map((point, index) => {
        const monthName =
            MONTH_NAMES[(startMonth + point.month) % MONTH_NAMES.length];

        return {
            ...point,
            monthName,
            label:
                index === visibleData.length - 1 || point.month % labelInterval !== 0
                    ? ''
                    : monthName,
        };
    });
}
