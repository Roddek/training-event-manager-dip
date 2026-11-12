import React from 'react';

export function EventBarChart({ events }) {
    const max = Math.max(...events.map((event) => event.value), 1);
    return <div className="bar-chart">{events.map((event) => <div className="bar-item" key={event.name}><div className="bar" style={{ height: `${(event.value / max) * 180}px`, background: event.color }} /><span>{event.name}</span><b>{event.value}</b></div>)}</div>;
}

export function EventDonutChart({ events }) {
    const total = events.reduce((sum, event) => sum + event.value, 0);
    let cursor = 0;
    const gradient = events.map((event) => {
        const start = (cursor / total) * 360;
        cursor += event.value;
        return `${event.color} ${start}deg ${(cursor / total) * 360}deg`;
    }).join(', ');
    return <div className="donut-wrap"><div className="donut-box"><div className="donut" style={{ background: `conic-gradient(${gradient})` }}><strong>{total}</strong><span>events</span></div></div><div className="legend">{events.map((event) => <span key={event.name}><i style={{ background: event.color }} />{event.name}: {event.value} ({Math.round((event.value / total) * 100)}%)</span>)}</div></div>;
}
