import { useState } from 'react';
import {
    deleteTrackedMeasurement,
    updateMeasurement,
    updateMeasurementColor,
    updateUserBodyFat,
} from '../../services/dashboardService.js';
import { MeasurementInputRow } from './MeasurementInputRow.jsx';

const fallbackColors = ['#2563eb', '#16a34a', '#dc2626', '#9333ea', '#ea580c', '#0891b2'];
const measurementTypes = [
    { key: 'bodyFatPct', label: 'Body fat percentage', unit: '%' },
    { key: 'BMI', label: 'BMI', unit: '' },
    { key: 'musclePct', label: 'Muscle percentage', unit: '%' },
    { key: 'RM', label: 'RM', unit: '' },
    { key: 'weight', label: 'Weight', unit: 'kg' },
    { key: 'visceral', label: 'Visceral fat', unit: '' },
];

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

function getNiceAxisBounds(values) {
    const dataMinimum = Math.min(...values);
    const dataMaximum = Math.max(...values);
    const dataRange = dataMaximum - dataMinimum;
    const targetStep = (dataRange || Math.max(Math.abs(dataMaximum) * 0.1, 0.1)) / 3;
    const stepMagnitude = 10 ** Math.floor(Math.log10(targetStep));
    const normalizedStep = targetStep / stepMagnitude;
    const stepFactor = normalizedStep <= 1 ? 1 : normalizedStep <= 2 ? 2 : normalizedStep <= 5 ? 5 : 10;
    const step = stepFactor * stepMagnitude;
    const minimum = Math.floor(dataMinimum / step + 1e-10) * step;
    const maximum = Math.ceil(dataMaximum / step - 1e-10) * step;
    return {
        minimum,
        maximum: maximum > minimum ? maximum : minimum + step,
        step,
    };
}

export function MeasurementChart({ chart, onUpdated }) {
    const [showTrend, setShowTrend] = useState(true);
    const [inputValues, setInputValues] = useState({});
    const [selectedTypes, setSelectedTypes] = useState([]);
    const [isAddingType, setIsAddingType] = useState(false);
    const [requestError, setRequestError] = useState('');
    const series = chart.trackDataSeries || [];
    const trackedDatas = chart.trackedDatas || [];
    const types = [...new Set([
        ...selectedTypes,
        ...trackedDatas.map((measurement) => measurement.type),
        ...series.map((item) => item.type),
    ])];
    const colors = new Map(series.map((item) => [item.type, item.color]));
    const colorForType = (type) =>
        colors.get(type) || fallbackColors[types.indexOf(type) % fallbackColors.length];
    const dates = [...new Set(trackedDatas.map((item) => item.date.slice(0, 10)))].sort();
    const values = trackedDatas.map((item) => item.value);
    const axisBounds = values.length
        ? getNiceAxisBounds(values)
        : { minimum: 0, maximum: 1, step: 0.25 };
    const axisRange = axisBounds.maximum - axisBounds.minimum;
    const yAxisTicks = Array.from(
        { length: Math.round(axisRange / axisBounds.step) + 1 },
        (_, index) => Number((axisBounds.minimum + index * axisBounds.step).toPrecision(12)),
    );
    const height = 235;
    const left = 34;
    const bottom = 40;
    const defaultWidth = 340;
    const dateSlotWidth = dates.length > 4 ? 68 : (defaultWidth - left - 8) / Math.max(dates.length + 1, 1);
    const chartWidth = dates.length > 4 ? left + 8 + dateSlotWidth * (dates.length + 1) : defaultWidth;
    const plotWidth = chartWidth - left - 8;
    const slotWidth = plotWidth / Math.max(dates.length + 1, 1);
    const plotHeight = height - bottom - 8;
    const valueToY = (value) =>
        plotHeight - ((value - axisBounds.minimum) / axisRange) * (plotHeight - 12);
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
    const setInputValue = (type, value) =>
        setInputValues((previous) => ({ ...previous, [type]: value }));
    const handleSave = async (type) => {
        const value = Number(inputValues[type]);
        const definition = measurementTypes.find((item) => item.key === type);
        if (!Number.isFinite(value) || value < 0 || (definition?.unit === '%' && value > 100)) {
            setRequestError(`Enter a valid ${definition?.label || type} value.`);
            return;
        }
        try {
            setRequestError('');
            await updateMeasurement(chart.id, { type, value });
            if (type === 'bodyFatPct') await updateUserBodyFat(value);
            setInputValue(type, '');
            onUpdated();
        } catch (error) {
            setRequestError(`Unable to save measurement: ${error.message}`);
        }
    };
    const handleColorChange = async (type, color) => {
        try {
            setRequestError('');
            await updateMeasurementColor(chart.id, type, color);
            onUpdated();
        } catch (error) {
            setRequestError(`Unable to save chart color: ${error.message}`);
        }
    };
    const handleRemoveLatest = async (type) => {
        const latest = trackedDatas
            .filter((measurement) => measurement.type === type)
            .sort((first, second) => new Date(second.date) - new Date(first.date))[0];
        if (!latest) return;
        try {
            setRequestError('');
            await deleteTrackedMeasurement(chart.id, latest.id);
            onUpdated();
        } catch (error) {
            setRequestError(`Unable to remove measurement: ${error.message}`);
        }
    };

    return (
        <div className="measurement-chart">
            <label className="measurement-trend-toggle">
                <input
                    type="checkbox"
                    checked={showTrend}
                    onChange={(event) => setShowTrend(event.target.checked)}
                />
                Show trend line
            </label>
            <div className="measurement-controls">
                {types.map((type) => {
                    const definition = measurementTypes.find((item) => item.key === type);
                    return (
                        <MeasurementInputRow
                            key={type}
                            id={`measurement-${chart.id}-${type}`}
                            label={definition?.label || type}
                            value={inputValues[type] || ''}
                            onChange={(value) => setInputValue(type, value)}
                            unit={definition?.unit}
                            onColorChange={(color) => handleColorChange(type, color)}
                            color={colorForType(type)}
                            colorLabel={`Choose color for ${definition?.label || type}`}
                            onSave={() => handleSave(type)}
                            onRevert={() => handleRemoveLatest(type)}
                            canRevert={trackedDatas.some((measurement) => measurement.type === type)}
                            saveLabel={`Save ${definition?.label || type} value`}
                            revertLabel={`Remove last ${definition?.label || type} value`}
                        />
                    );
                })}
                {isAddingType ? (
                    <select
                        aria-label="Select measurement type"
                        autoFocus
                        value=""
                        onChange={(event) => {
                            if (event.target.value) {
                                setSelectedTypes((previous) => [
                                    ...new Set([...previous, event.target.value]),
                                ]);
                            }
                            setIsAddingType(false);
                        }}
                        onBlur={() => setIsAddingType(false)}
                    >
                        <option value="" disabled>Select measurement type</option>
                        {measurementTypes
                            .filter((type) => !types.includes(type.key))
                            .map((type) => (
                                <option key={type.key} value={type.key}>{type.label}</option>
                            ))}
                    </select>
                ) : (
                    <button
                        type="button"
                        className="measurement-add"
                        aria-label="Add another measurement"
                        onClick={() => setIsAddingType(true)}
                    >
                        +
                    </button>
                )}
            </div>
            {requestError ? <p className="measurement-error" role="alert">{requestError}</p> : null}
            <div className="measurement-chart-scroll" role="region" aria-label="Measurements chart">
                {dates.length === 0 ? (
                    <div className="measurement-empty">No saved measurements yet.</div>
                ) : (
                <svg
                    className="measurement-chart-svg"
                    viewBox={`0 0 ${chartWidth} ${height}`}
                    width="100%"
                    preserveAspectRatio="none"
                    role="img"
                    aria-label="Measurements over time with average trend lines"
                >
                    {yAxisTicks.map((tick) => {
                        const y = plotHeight
                            - ((tick - axisBounds.minimum) / axisRange) * (plotHeight - 12);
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
                                    {Number(tick.toPrecision(6)).toString()}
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
                            const barHeight = (measurement.value - axisBounds.minimum)
                                / axisRange * (plotHeight - 12);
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
                    {showTrend && types.map((type) => {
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
                                    y1={valueToY(previous.y)}
                                    x2={left + (point.x + 0.5) * slotWidth}
                                    y2={valueToY(point.y)}
                                    stroke={colorForType(type)}
                                    strokeDasharray="5 4"
                                    strokeWidth="2"
                                    className="measurement-trend-line"
                                />
                            );
                        });
                    })}
                </svg>
                )}
            </div>
        </div>
    );
}
