import React, { useMemo, useState } from 'react';

export function SvgLineChart({ points, measurements = [], color, yUnit = 'kg' }) {
    const [selected, setSelected] = useState(null);
    const width = 720;
    const height = 270;
    const pad = { left: 48, right: 12, top: 16, bottom: 32 };
    const values = [...points.map((point) => point.value), ...measurements.map((point) => point.value)];
    const min = values.length ? Math.min(...values) : 0;
    const max = values.length ? Math.max(...values) : 1;
    const range = Math.max(max - min, 1);
    const axisMin = (min + max) / 2 - range * 1.5;
    const axisRange = range * 3;
    const x = (index) => pad.left + (index / Math.max(points.length - 1, 1)) * (width - pad.left - pad.right);
    const y = (value) => pad.top + (1 - (value - axisMin) / axisRange) * (height - pad.top - pad.bottom);
    const path = useMemo(() => points.map((point, index) => `${index ? 'L' : 'M'} ${x(index)} ${y(point.value)}`).join(' '), [points]);

    return (
        <div className="line-chart">
            <svg viewBox={`0 0 ${width} ${height}`} role="img">
                {[0, 1, 2, 3, 4].map((step) => {
                    const value = axisMin + (axisRange / 4) * step;
                    const lineY = y(value);
                    return <g key={step}><line x1={pad.left} x2={width - pad.right} y1={lineY} y2={lineY} className="grid-line" /><text x="4" y={lineY + 4} className="axis-label">{value.toFixed(1)}</text></g>;
                })}
                <path d={path} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
                {measurements.map((point, index) => {
                    const position = points.reduce((closest, candidate, candidateIndex) =>
                        Math.abs(new Date(candidate.date) - new Date(point.date)) < Math.abs(new Date(points[closest]?.date) - new Date(point.date)) ? candidateIndex : closest, 0);
                    return <circle key={point.id || index} cx={x(position)} cy={y(point.value)} r="6" fill={color} className="measurement-dot" onClick={() => setSelected(selected === index ? null : index)} />;
                })}
                {points.map((point, index) => point.label ? <text key={index} x={x(index)} y={height - 8} textAnchor="middle" className="axis-label">{point.label}</text> : null)}
            </svg>
            <span className="axis-unit">{yUnit}</span>
            {selected !== null ? <div className="chart-tooltip">{new Date(measurements[selected].date).toLocaleDateString()}<br />{measurements[selected].value.toFixed(1)} {yUnit}</div> : null}
        </div>
    );
}
