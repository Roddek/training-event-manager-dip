import React, { useMemo, useState } from 'react';

function formatDayMonth(date) {
    const value = new Date(date);
    if (Number.isNaN(value.getTime())) return '';
    return `${String(value.getUTCMonth() + 1).padStart(2, '0')}. ${String(value.getUTCDate()).padStart(2, '0')}.`;
}

export function SvgLineChart({
    points,
    measurements = [],
    color,
    yUnit = 'kg',
    dateLabelFormat = 'monthYear',
    axisMinimum,
}) {
    const [hovered, setHovered] = useState(null);
    const [selected, setSelected] = useState(null);
    const width = 720;
    const height = 405;
    const pad = { left: 48, right: 12, top: 16, bottom: 32 };
    const values = [...points.map((point) => point.value), ...measurements.map((point) => point.value)];
    const min = Number.isFinite(axisMinimum)
        ? Math.min(axisMinimum, ...measurements.map((point) => point.value))
        : (values.length ? Math.min(...values) : 0);
    const max = values.length ? Math.max(...values) : 1;
    const axisRange = Math.max(max - min, 1);
    const axisMin = min;
    const x = (index) => pad.left + (index / Math.max(points.length - 1, 1)) * (width - pad.left - pad.right);
    const y = (value) => pad.top + (1 - (value - axisMin) / axisRange) * (height - pad.top - pad.bottom);
    const path = useMemo(
        () => points.map((point, index) => `${index ? 'L' : 'M'} ${x(index)} ${y(point.value)}`).join(' '),
        [points],
    );
    const formatDate = (date) => dateLabelFormat === 'dayMonth'
        ? formatDayMonth(date)
        : new Date(date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    const dateTickIndexes = new Set(
        points.reduce((indexes, point, index) => {
            if (Number.isFinite(point.day) && point.day % 14 === 0) {
                indexes.push(index);
            }
            return indexes;
        }, []),
    );
    const formatPoint = (point) => ({
        x: point.date
            ? formatDate(point.date)
            : point.monthName || point.label || new Date().toLocaleDateString(),
        y: `${point.value.toFixed(1)} ${yUnit}`,
    });
    const handleMove = (event) => {
        const bounds = event.currentTarget.getBoundingClientRect();
        const svgX = ((event.clientX - bounds.left) / bounds.width) * width;
        const index = Math.max(
            0,
            Math.min(
                points.length - 1,
                Math.round((svgX - pad.left) / ((width - pad.left - pad.right) / Math.max(points.length - 1, 1))),
            ),
        );
        setHovered({ index, pointX: x(index), pointY: y(points[index].value), ...formatPoint(points[index]) });
    };

    return (
        <div className="line-chart">
            <svg
                viewBox={`0 0 ${width} ${height}`}
                preserveAspectRatio="none"
                role="img"
                onMouseMove={handleMove}
                onMouseLeave={() => setHovered(null)}
            >
                {[0, 1, 2, 3, 4].map((step) => {
                    const value = axisMin + (axisRange / 4) * step;
                    const lineY = y(value);
                    return (
                        <g key={step}>
                            <line x1={pad.left} x2={width - pad.right} y1={lineY} y2={lineY} className="grid-line" />
                            <text x="4" y={lineY + 4} className="axis-label">{value.toFixed(1)}</text>
                        </g>
                    );
                })}
                <path d={path} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
                {hovered ? <circle cx={x(hovered.index)} cy={y(points[hovered.index].value)} r="5" fill={color} className="hover-dot" /> : null}
                {measurements.map((point, index) => {
                    const position = points.reduce(
                        (closest, candidate, candidateIndex) =>
                            Math.abs(new Date(candidate.date) - new Date(point.date)) <
                            Math.abs(new Date(points[closest]?.date) - new Date(point.date))
                                ? candidateIndex
                                : closest,
                        0,
                    );
                    return (
                        <circle
                            key={point.id || index}
                            cx={x(position)}
                            cy={y(point.value)}
                            r="6"
                            fill={color}
                            className="measurement-dot"
                            onClick={() => setSelected(selected === index ? null : index)}
                        />
                    );
                })}
                {points.map((point, index) =>
                    (dateLabelFormat === 'dayMonth' ? dateTickIndexes.has(index) : point.label)
                        ? <text
                            key={index}
                            x={x(index) + (index === 0 ? 4 : 0)}
                            y={height - 8}
                            textAnchor={index === 0 ? 'start' : 'middle'}
                            className="axis-label x-axis-label"
                        >
                            {point.date ? formatDate(point.date) : point.label}
                        </text>
                        : null,
                )}
            </svg>
            {hovered ? <div className="line-tooltip" style={{ left: `clamp(56px, ${(hovered.pointX / width) * 100}%, calc(100% - 56px))`, top: `max(55px, ${(hovered.pointY / height) * 100}%)`, borderColor: color }}><strong>{hovered.x}</strong><span>{hovered.y}</span></div> : null}
            {selected !== null ? (() => {
                const measurement = measurements[selected];
                const position = points.reduce(
                    (closest, point, index) =>
                        Math.abs(new Date(point.date) - new Date(measurement.date)) <
                        Math.abs(new Date(points[closest]?.date) - new Date(measurement.date)) ? index : closest,
                    0,
                );
                return <div className="chart-tooltip" style={{ left: `${(x(position) / width) * 100}%`, top: `${(y(measurement.value) / height) * 100}%`, borderColor: color }}><strong>{formatDate(measurement.date)}</strong><span>{measurement.value.toFixed(1)} {yUnit}</span></div>;
            })() : null}
        </div>
    );
}
