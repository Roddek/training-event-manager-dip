import { useLayoutEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import { removeDashboardChart } from '../../services/dashboardService.js';
import { EventBarChart, EventDonutChart } from '../../charts/EventCharts.jsx';
import { MeasurementChart } from '../../charts/MeasurementChart.jsx';
import { FatChart, MuscleChart } from '../../charts/PredictionCharts.jsx';
import { chartTitles } from '../chartTitles.js';

const colors = ['#2563eb', '#16a34a', '#dc2626', '#9333ea', '#ea580c', '#0891b2'];

function groupedEvents(events) {
    const valid = events.map((event) => ({ ...event, date: new Date(event.date) }))
        .filter((event) => !Number.isNaN(event.date.getTime()));
    const latestMonth = valid.length
        ? valid.sort((a, b) => b.date - a.date)[0].date.toISOString().slice(0, 7)
        : null;
    const counts = new Map();
    valid.filter((event) => event.date.toISOString().slice(0, 7) === latestMonth).forEach((event) => {
        const current = counts.get(event.name) || {
            value: 0,
            color: event.tag?.color || colors[counts.size % colors.length],
        };
        counts.set(event.name, { ...current, value: current.value + 1 });
    });
    return [...counts.entries()].map(([name, value]) => ({ name, ...value }));
}

function latestEventMonth(events) {
    const dates = events.map((event) => new Date(event.date))
        .filter((date) => !Number.isNaN(date.getTime()));
    return dates.length ? dates.sort((a, b) => b - a)[0].toISOString().slice(0, 7) : null;
}

function EmptyChart() {
    return <Box component="div" className="empty-chart">Add an event to see your productivity here.</Box>;
}

export default function ChartCard({
    chart,
    events,
    user,
    onUpdated,
    onDragStart,
    onDragMove,
    onDragEnd,
    isDragging,
    preview = false,
    style,
}) {
    const cardRef = useRef(null);
    const [maxWidth, setMaxWidth] = useState(null);
    const [isInfoVisible, setIsInfoVisible] = useState(false);
    const eventData = groupedEvents(events);
    const title = chartTitles[chart.chartType];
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

    return (
        <Box
            component="article"
            ref={cardRef}
            onPointerDown={preview ? undefined : updateMaxWidth}
            className={`card chart-${chart.chartType}${isDragging ? ' is-dragging' : ''}`}
            data-chart-id={chart.id}
            style={{ ...style, ...(maxWidth ? { maxWidth: `${maxWidth}px` } : {}) }}
        >
            <Box
                component="div"
                className="card-heading drag-handle"
                title="Drag to reorder"
                onPointerDown={preview ? undefined : (event) => onDragStart(event, chart.id)}
                onPointerMove={preview ? undefined : (event) => onDragMove(event, chart.id)}
                onPointerUp={preview ? undefined : onDragEnd}
                onPointerCancel={preview ? undefined : onDragEnd}
            >
                <Box component="h2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <DragIndicatorIcon aria-hidden="true" sx={{ fontSize: 20 }} />
                    {title}
                </Box>
                {chart.chartType === 'muscle' || chart.chartType === 'fat' ? (
                    <IconButton
                        className="chart-info-button"
                        aria-label={`Show information about ${title}`}
                        aria-expanded={isInfoVisible}
                        onPointerDown={(event) => event.stopPropagation()}
                        onClick={() => setIsInfoVisible((visible) => !visible)}
                        sx={{ width: 28, height: 28, padding: 0 }}
                    >
                        <Box component="span" aria-hidden="true">i</Box>
                    </IconButton>
                ) : null}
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
            </Box>
            {isInfoVisible ? (
                <Box component="p" className="chart-info">
                    {chart.chartType === 'muscle'
                        ? 'Gompertz model predicts lean body mass development.'
                        : 'Thomas–Martin–Heymsfield model predicts body-weight changes based on energy balance.'}
                </Box>
            ) : null}
            {(chart.chartType === 'bar' || chart.chartType === 'pie') ? (
                <Box component="p" className="chart-subtitle">
                    {month ? `${month} (last productive month)` : 'No event data yet'}
                </Box>
            ) : null}
            {chart.chartType === 'bar' && (eventData.length ? <EventBarChart events={eventData} /> : <EmptyChart />)}
            {chart.chartType === 'pie' && (eventData.length ? <EventDonutChart events={eventData} /> : <EmptyChart />)}
            {chart.chartType === 'muscle' && <MuscleChart track={chart} user={user} onUpdated={onUpdated} />}
            {chart.chartType === 'fat' && <FatChart track={chart} user={user} onUpdated={onUpdated} />}
            {chart.chartType === 'measurement' && <MeasurementChart chart={chart} onUpdated={onUpdated} />}
        </Box>
    );
}
