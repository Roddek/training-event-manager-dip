const measurementLabels = {
    bodyFatPct: 'Body fat percentage',
    BMI: 'BMI',
    musclePct: 'Muscle percentage',
    RM: 'RM',
    weight: 'Weight',
    visceral: 'Visceral fat',
};
const fallbackColors = ['#2563eb', '#16a34a', '#dc2626', '#9333ea', '#ea580c', '#0891b2'];

function averagePoint(points) {
    return {
        x: points.reduce((sum, point) => sum + point.x, 0) / points.length,
        y: points.reduce((sum, point) => sum + point.y, 0) / points.length,
    };
}

function getTrendPoints(points) {
    if (points.length < 2) return null;
    if (points.length === 2) return points;
    if (points.length === 3) return [points[0], averagePoint(points.slice(1))];

    const splitIndex = Math.ceil(points.length / 2);
    return [averagePoint(points.slice(0, splitIndex)), averagePoint(points.slice(splitIndex))];
}

function formatValue(value) {
    return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export function MeasurementChart({ chart }) {
    const series = chart.trackDataSeries || [];
    const trackedDatas = chart.trackedDatas || [];
    if (!trackedDatas.length) {
        return <div className="empty-chart">No measurements yet.</div>;
    }

    const types = [...new Set([
        ...trackedDatas.map((measurement) => measurement.type),
        ...series.map((item) => item.type),
    ])];
    const colors = new Map(series.map((item) => [item.type, item.color]));
    const colorForType = (type) =>
        colors.get(type) || fallbackColors[types.indexOf(type) % fallbackColors.length];
    const dates = [...new Set(trackedDatas.map((item) => item.date.slice(0, 10)))].sort();
    const maxValue = Math.max(...trackedDatas.map((item) => item.value), 1);
    const height = 235;
    const left = 34;
    const bottom = 40;
    const dateSlotWidth = dates.length > 4 ? 68 : (340 - left - 8) / Math.max(dates.length + 1, 1);
    const chartWidth = dates.length > 4 ? left + 8 + dateSlotWidth * (dates.length + 1) : 340;
    const plotWidth = chartWidth - left - 8;
    const slotWidth = plotWidth / Math.max(dates.length + 1, 1);
    const plotHeight = height - bottom - 8;
    const groups = dates.map((date) =>
        types.flatMap((type) =>
            trackedDatas.filter(
                (measurement) => measurement.date.slice(0, 10) === date && measurement.type === type,
            ),
        ),
    );
    const barWidth = Math.max(
        10,
        Math.min(28, plotWidth / Math.max(dates.length * types.length * 1.5, 1)),
    );

    return (
        <>
            <div className="measurement-chart-legend">
                {types.map((type) => (
                    <span className="measurement-series-label" key={type}>
                        <i style={{ backgroundColor: colorForType(type) }} />
                        {measurementLabels[type] || type}
                    </span>
                ))}
            </div>
            <div className="measurement-chart-scroll" role="region" aria-label="Measurements chart">
                <svg
                    className="measurement-chart-svg"
                    viewBox={`0 0 ${chartWidth} ${height}`}
                    height={height}
                    width={dates.length > 4 ? chartWidth : '100%'}
                    role="img"
                    aria-label="Measurements over time with average trend lines"
                >
                    {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
                        const y = plotHeight - tick * (plotHeight - 12);
                        return (
                            <g key={tick}>
                                <line
                                    x1={left}
                                    y1={y}
                                    x2={chartWidth - 8}
                                    y2={y}
                                    className="measurement-grid-line"
                                />
                                <text
                                    x={left - 5}
                                    y={y + 3}
                                    textAnchor="end"
                                    className="measurement-axis-label"
                                >
                                    {formatValue(maxValue * tick)}
                                </text>
                            </g>
                        );
                    })}
                    <line
                        x1={left}
                        y1={plotHeight}
                        x2={chartWidth - 8}
                        y2={plotHeight}
                        className="measurement-axis-line"
                    />
                    {groups.map((group, dateIndex) =>
                        group.map((measurement, indexInDate) => {
                            const x = left + (dateIndex + 0.5) * slotWidth
                                + (indexInDate - (group.length - 1) / 2) * (barWidth + 3);
                            const barHeight = (measurement.value / maxValue) * (plotHeight - 12);
                            return (
                                <rect
                                    key={measurement.id}
                                    className="measurement-bar"
                                    x={x - barWidth / 2}
                                    y={plotHeight - barHeight}
                                    width={barWidth}
                                    height={barHeight}
                                    rx="3"
                                    fill={colorForType(measurement.type)}
                                >
                                    <title>
                                        {`${measurement.date.slice(0, 10)}: ${measurement.value}`}
                                    </title>
                                </rect>
                            );
                        }),
                    )}
                    {dates.map((date, index) => (
                        <text
                            key={date}
                            x={left + (index + 0.5) * slotWidth}
                            y={height - 19}
                            textAnchor="middle"
                            className="measurement-axis-label"
                        >
                            {`${date.slice(5, 7)}. ${date.slice(8, 10)}.`}
                        </text>
                    ))}
                    <text x={left} y={height - 3} textAnchor="start" className="measurement-axis-label">
                        {dates[0].slice(0, 4)}
                    </text>
                    <text
                        x={chartWidth - 8}
                        y={height - 3}
                        textAnchor="end"
                        className="measurement-axis-label"
                    >
                        {dates[dates.length - 1].slice(0, 4)}
                    </text>
                    {types.map((type) => {
                        const points = trackedDatas
                            .filter((measurement) => measurement.type === type)
                            .map((measurement) => ({
                                x: dates.indexOf(measurement.date.slice(0, 10)),
                                y: measurement.value,
                            }));
                        const trendPoints = getTrendPoints(points);
                        if (!trendPoints) return null;

                        const lastPoint = trendPoints[trendPoints.length - 1];
                        const previousPoint = trendPoints[trendPoints.length - 2];
                        const xDelta = lastPoint.x - previousPoint.x;
                        const slope = xDelta
                            ? (lastPoint.y - previousPoint.y) / xDelta
                            : 0;
                        const predictionPoint = {
                            x: dates.length + 0.5,
                            y: lastPoint.y + slope * (dates.length + 0.5 - lastPoint.x),
                        };
                        const startPoint = points.length > 3
                            ? { x: 0, y: trendPoints[0].y - slope * trendPoints[0].x }
                            : trendPoints[0];
                        const linePoints = points.length > 3
                            ? [startPoint, ...trendPoints, predictionPoint]
                            : [...trendPoints, predictionPoint];

                        return linePoints.slice(1).map((point, index) => {
                            const previous = linePoints[index];
                            return (
                                <line
                                    key={`trend-${type}-${index}`}
                                    x1={left + (previous.x + 0.5) * slotWidth}
                                    y1={plotHeight - (previous.y / maxValue) * (plotHeight - 12)}
                                    x2={left + (point.x + 0.5) * slotWidth}
                                    y2={plotHeight - (point.y / maxValue) * (plotHeight - 12)}
                                    stroke={colorForType(type)}
                                    strokeDasharray="5 4"
                                    strokeWidth="2"
                                    className="measurement-trend-line"
                                />
                            );
                        });
                    })}
                </svg>
            </div>
        </>
    );
}
