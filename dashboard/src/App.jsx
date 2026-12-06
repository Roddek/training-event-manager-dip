import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import { useDashboard } from './hooks/useDashboard.js';
import { removeDashboardChart, updateDashboardOrder } from './services/dashboardService.js';
import { EventBarChart, EventDonutChart } from './charts/EventCharts.jsx';
import { MeasurementChart } from './charts/MeasurementChart.jsx';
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

function latestEventMonth(events) {
    const dates = events.map((event) => new Date(event.date)).filter((date) => !Number.isNaN(date.getTime()));
    return dates.length ? dates.sort((a, b) => b - a)[0].toISOString().slice(0, 7) : null;
}

function Card({ chart, events, user, onUpdated, onDragStart, onDragMove, onDragEnd, isDragging, preview = false, style }) {
    const cardRef = useRef(null);
    const [maxWidth, setMaxWidth] = useState(null);
    const eventData = groupedEvents(events);
    const title = { bar: 'Completed events', pie: 'Event distribution', muscle: 'Muscle gain', fat: 'Fat loss', measurement: 'Measurements' }[chart.chartType];
    const month = latestEventMonth(events);
    const updateMaxWidth = () => {
        const left = cardRef.current?.getBoundingClientRect().left;
        if (left === undefined) return;
        const rightPadding = window.innerWidth <= 700 ? 32 : 64;
        setMaxWidth(Math.max(0, window.innerWidth - left - rightPadding));
    };
    useLayoutEffect(() => {
        updateMaxWidth();
        window.addEventListener('resize', updateMaxWidth);
        return () => window.removeEventListener('resize', updateMaxWidth);
    }, []);
    return <article ref={cardRef} onPointerDown={preview ? undefined : updateMaxWidth} className={`card chart-${chart.chartType}${isDragging ? ' is-dragging' : ''}`} data-chart-id={chart.id} style={{ ...style, ...(maxWidth ? { maxWidth: `${maxWidth}px` } : {}) }}>
        <div
            className="card-heading drag-handle"
            title="Drag to reorder"
            onPointerDown={preview ? undefined : (event) => onDragStart(event, chart.id)}
            onPointerMove={preview ? undefined : (event) => onDragMove(event, chart.id)}
            onPointerUp={preview ? undefined : onDragEnd}
            onPointerCancel={preview ? undefined : onDragEnd}
        >
            <h2>☷ {title}</h2>
            <IconButton
                tabIndex={preview ? -1 : 0}
                className="remove-button"
                onPointerDown={(event) => event.stopPropagation()}
                onClick={preview ? undefined : () => removeDashboardChart(chart.id).then(onUpdated)}
                aria-label={`Remove ${title} from dashboard`}
                sx={{
                    width: 28,
                    height: 28,
                    padding: 0,
                    color: '#0f172a',
                    fontSize: 26,
                    lineHeight: 1,
                }}
            >
                ×
            </IconButton>
        </div>
        {(chart.chartType === 'bar' || chart.chartType === 'pie') ? <p className="chart-subtitle">{month ? `${month} (last productive month)` : 'No event data yet'}</p> : null}
        {chart.chartType === 'bar' && (eventData.length ? <EventBarChart events={eventData} /> : <Empty />)}
        {chart.chartType === 'pie' && (eventData.length ? <EventDonutChart events={eventData} /> : <Empty />)}
        {chart.chartType === 'muscle' && <MuscleChart track={chart} user={user} onUpdated={onUpdated} />}
        {chart.chartType === 'fat' && <FatChart track={chart} user={user} onUpdated={onUpdated} />}
        {chart.chartType === 'measurement' && <MeasurementChart chart={chart} />}
    </article>;
}

function Empty() { return <div className="empty-chart">Add an event to see your productivity here.</div>; }

export default function App() {
    const { data, loading, error, refresh, appOnline, databaseOnline } = useDashboard();
    const charts = useMemo(() => data?.charts || [], [data]);
    const [orderedCharts, setOrderedCharts] = useState(null);
    const [draggingId, setDraggingId] = useState(null);
    const [dragPreview, setDragPreview] = useState(null);
    const [dropIndicator, setDropIndicator] = useState(null);
    const [placedId, setPlacedId] = useState(null);
    const draggedId = useRef(null);
    const pointerPosition = useRef(null);
    const previousPositions = useRef(null);
    const visibleCharts = orderedCharts || charts;

    const handleDragStart = (event, chartId) => {
        event.preventDefault();
        event.currentTarget.setPointerCapture?.(event.pointerId);
        draggedId.current = chartId;
        setDraggingId(chartId);
        const rect = event.currentTarget.closest('.card').getBoundingClientRect();
        const chart = charts.find((item) => item.id === chartId);
        setDragPreview({ chartId, title: { bar: 'Completed events', pie: 'Event distribution', muscle: 'Muscle gain', fat: 'Fat loss', measurement: 'Measurements' }[chart?.chartType], x: rect.left, y: rect.top, width: rect.width, height: rect.height });
        pointerPosition.current = { x: event.clientX, y: event.clientY };
        setOrderedCharts((current) => current || charts);
    };

    const handleDragMove = (event, chartId) => {
        if (draggedId.current !== chartId) return;
        pointerPosition.current = { x: event.clientX, y: event.clientY };
        setDragPreview((current) => current && ({
            ...current,
            x: event.clientX - current.width / 2,
            y: event.clientY - 24,
        }));
        const cards = [...document.querySelectorAll('.grid > .card')].filter(
            (card) => card.dataset.chartId !== chartId,
        );
        const target = cards.find((card) => {
            const rect = card.getBoundingClientRect();
            return event.clientY >= rect.top && event.clientY <= rect.bottom
                && event.clientX <= rect.right;
        });
        if (target) {
            const rect = target.getBoundingClientRect();
            setDropIndicator({
                left: event.clientX < rect.left + rect.width / 2 ? rect.left - 8 : rect.right + 8,
                top: rect.top,
                height: rect.height,
            });
        } else {
            setDropIndicator(null);
        }
    };

    const handleDragEnd = (event) => {
        if (!draggedId.current) return;
        pointerPosition.current = { x: event.clientX, y: event.clientY };
        const current = orderedCharts || charts;
        const draggedChartId = draggedId.current;
        const cards = [...document.querySelectorAll('.grid > .card')].filter(
            (card) => card.dataset.chartId !== draggedChartId,
        );
        const position = pointerPosition.current;
        const rows = [];
        cards.forEach((card) => {
            const rect = card.getBoundingClientRect();
            let row = rows.find((candidate) => Math.abs(candidate.top - rect.top) < 8);
            if (!row) {
                row = { top: rect.top, bottom: rect.bottom, cards: [] };
                rows.push(row);
            }
            row.bottom = Math.max(row.bottom, rect.bottom);
            row.cards.push({ card, rect });
        });
        rows.sort((a, b) => a.top - b.top);
        rows.forEach((row) => row.cards.sort((a, b) => a.rect.left - b.rect.left));
        let targetCard = null;
        if (rows.length && position.y <= rows[rows.length - 1].bottom) {
            const row = rows.reduce((best, candidate) => {
                const distance = position.y < candidate.top
                    ? candidate.top - position.y
                    : position.y > candidate.bottom ? position.y - candidate.bottom : 0;
                return !best || distance < best.distance ? { row: candidate, distance } : best;
            }, null)?.row;
            if (row) {
                targetCard = row.cards.find(({ rect }) => position.x < rect.left + rect.width / 2)?.card
                    || rows[rows.indexOf(row) + 1]?.cards[0]?.card
                    || null;
            }
        }
        const next = [...current];
        previousPositions.current = new Map(
            cards.map((card) => [card.dataset.chartId, card.getBoundingClientRect()]),
        );
        const from = next.findIndex((chart) => chart.id === draggedChartId);
        const [moved] = next.splice(from, 1);
        const target = targetCard
            ? next.findIndex((chart) => chart.id === targetCard.dataset.chartId)
            : next.length;
        next.splice(Math.max(0, target), 0, moved);
        draggedId.current = null;
        setDraggingId(null);
        setDragPreview(null);
        setDropIndicator(null);
        pointerPosition.current = null;
        setOrderedCharts(next);
        setPlacedId(draggedChartId);
        requestAnimationFrame(() => {
            document.querySelectorAll('.grid > .card').forEach((card) => {
                const before = previousPositions.current?.get(card.dataset.chartId);
                const after = card.getBoundingClientRect();
                if (!before) return;
                const x = before.left - after.left;
                const y = before.top - after.top;
                if (!x && !y) return;
                card.style.transition = 'none';
                card.style.transform = `translate(${x}px, ${y}px)`;
                card.getBoundingClientRect();
                card.style.transition = 'transform .28s ease-out';
                card.style.transform = '';
                window.setTimeout(() => { card.style.transition = ''; }, 320);
            });
        });
        window.setTimeout(() => setPlacedId(null), 320);
        updateDashboardOrder(next.map((chart) => chart.id)).then(() => {
            setOrderedCharts(null);
            refresh();
        });
    };

    return (
        <main>
            <header>
                <div>
                    <h1>Fitness dashboard</h1>
                    <p>Remote charts from your mobile application</p>
                </div>
                <div className="connection-status">
                    <span><i className={appOnline ? 'online' : 'offline'} />app</span>
                    <span><i className={databaseOnline ? 'online' : 'offline'} />database</span>
                </div>
            </header>
            {loading && !data ? (
                <div className="status">Loading dashboard...</div>
            ) : error && !data ? (
                <div className="status error">
                    {error}
                    <Button
                        onClick={refresh}
                        variant="contained"
                        sx={{
                            borderRadius: '10px',
                            padding: '10px 16px',
                            fontWeight: 700,
                            textTransform: 'none',
                        }}
                    >
                        Try again
                    </Button>
                </div>
            ) : visibleCharts.length === 0 ? (
                <div className="status">
                    No charts have been selected on the mobile application.
                </div>
            ) : (
                <section className="grid">
                    {visibleCharts.map((chart) => (
                        <React.Fragment key={chart.id}>
                            <Card
                                chart={chart}
                                events={data.events}
                                user={data.user}
                                onUpdated={refresh}
                                onDragStart={handleDragStart}
                                onDragMove={handleDragMove}
                                onDragEnd={handleDragEnd}
                                isDragging={draggingId === chart.id}
                                style={
                                    placedId === chart.id
                                        ? { animation: 'card-place .28s ease-out' }
                                        : undefined
                                }
                            />
                            {draggingId === chart.id ? (
                                <div
                                    className="drag-placeholder"
                                    style={{
                                        width: dragPreview?.width,
                                        height: dragPreview?.height,
                                    }}
                                />
                            ) : null}
                        </React.Fragment>
                    ))}
                    {dropIndicator ? (
                        <div
                            className="drop-indicator"
                            style={{
                                left: dropIndicator.left,
                                top: dropIndicator.top,
                                height: dropIndicator.height,
                            }}
                        />
                    ) : null}
                    {dragPreview ? (
                        <Card
                            preview
                            chart={visibleCharts.find(
                                (chart) => chart.id === dragPreview.chartId,
                            )}
                            events={data.events}
                            user={data.user}
                            onUpdated={refresh}
                            style={{
                                position: 'fixed',
                                left: dragPreview.x,
                                top: dragPreview.y,
                                width: dragPreview.width,
                                height: dragPreview.height,
                                zIndex: 1000,
                                pointerEvents: 'none',
                            }}
                        />
                    ) : null}
                </section>
            )}
        </main>
    );
}
