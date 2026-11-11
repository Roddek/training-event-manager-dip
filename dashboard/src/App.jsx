import React, { useMemo } from 'react';
import { useDashboard } from './hooks/useDashboard.js';
import { EventBarChart, EventDonutChart } from './charts/EventCharts.jsx';
import { FatChart, MuscleChart } from './charts/PredictionCharts.jsx';

const colors = ['#2563eb', '#16a34a', '#dc2626', '#9333ea', '#ea580c', '#0891b2'];

function groupedEvents(events) {
    const valid = events.map((event) => ({ ...event, date: new Date(event.date) })).filter((event) => !Number.isNaN(event.date.getTime()));
    const latestMonth = valid.length ? valid.sort((a, b) => b.date - a.date)[0].date.toISOString().slice(0, 7) : null;
    const counts = new Map();
    valid.filter((event) => event.date.toISOString().slice(0, 7) === latestMonth).forEach((event) => {
        const current = counts.get(event.name) || { value: 0, color: event.tag?.color || colors[counts.size % colors.length] };
        counts.set(event.name, { ...current, value: current.value + 1 });
    });
    return [...counts.entries()].map(([name, value]) => ({ name, ...value }));
}

function Card({ chart, events, user }) {
    const eventData = groupedEvents(events);
    const title = { bar: 'Completed events', pie: 'Event distribution', muscle: 'Muscle gain', fat: 'Fat loss' }[chart.chartType];
    return <article className="card"><h2>{title}</h2>{chart.chartType === 'bar' && (eventData.length ? <EventBarChart events={eventData} /> : <Empty />)}{chart.chartType === 'pie' && (eventData.length ? <EventDonutChart events={eventData} /> : <Empty />)}{chart.chartType === 'muscle' && <MuscleChart track={chart} user={user} />}{chart.chartType === 'fat' && <FatChart track={chart} user={user} />}</article>;
}

function Empty() { return <div className="empty-chart">Add an event to see your productivity here.</div>; }

export default function App() {
    const { data, loading, error, refresh } = useDashboard();
    const charts = useMemo(() => data?.charts || [], [data]);
    return <main><header><div><h1>Fitness dashboard</h1><p>Remote charts from your mobile application</p></div><button onClick={refresh}>Refresh</button></header>{loading && !data ? <div className="status">Loading dashboard...</div> : error && !data ? <div className="status error">{error}<button onClick={refresh}>Try again</button></div> : charts.length === 0 ? <div className="status">No charts have been selected on the mobile application.</div> : <section className="grid">{charts.map((chart) => <Card key={chart.id} chart={chart} events={data.events} user={data.user} />)}</section>}</main>;
}
