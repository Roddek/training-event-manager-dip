import React from 'react';
import Box from '@mui/material/Box';

export function EventBarChart({ events }) {
    const max = Math.max(...events.map((event) => event.value), 1);
    const ticks = Array.from({ length: max + 1 }, (_, index) => index);
    return (
        <Box component="div" className="bar-chart">
            <Box component="div" className="bar-chart-body">
                <Box component="div" className="bar-axis" aria-hidden="true">
                    {ticks.map((tick) => (
                        <Box
                            component="span"
                            key={tick}
                            className="bar-axis-label"
                            style={{ bottom: `${(tick / max) * 100}%` }}
                        >
                            {tick}
                        </Box>
                    ))}
                </Box>
                <Box component="div" className="bar-plot">
                    {ticks.map((tick) => (
                        <Box
                            component="span"
                            key={tick}
                            className="bar-grid-line"
                            style={{ bottom: `${(tick / max) * 100}%` }}
                        />
                    ))}
                    <Box component="div" className="bar-columns">
                        {events.map((event) => (
                            <Box component="div" className="bar-column" key={event.name}>
                                <Box
                                    component="div"
                                    className="bar"
                                    style={{
                                        height: `${(event.value / max) * 100}%`,
                                        background: event.color,
                                    }}
                                />
                            </Box>
                        ))}
                    </Box>
                </Box>
            </Box>
            <Box component="div" className="bar-categories">
                <Box component="span" aria-hidden="true" />
                {events.map((event) => (
                    <Box component="div" className="bar-category" key={event.name}>
                        <Box component="span" className="bar-label" title={event.name}>{event.name}</Box>
                        <Box component="b">{event.value}</Box>
                    </Box>
                ))}
            </Box>
        </Box>
    );
}

export function EventDonutChart({ events }) {
    const total = events.reduce((sum, event) => sum + event.value, 0);
    let cursor = 0;
    const gradient = events.map((event) => {
        const start = (cursor / total) * 360;
        cursor += event.value;
        return `${event.color} ${start}deg ${(cursor / total) * 360}deg`;
    }).join(', ');
    return <Box component="div" className="donut-wrap"><Box component="div" className="donut-box"><Box component="div" className="donut" style={{ background: `conic-gradient(${gradient})` }}><Box component="strong">{total}</Box><Box component="span">events</Box></Box></Box><Box component="div" className="legend">{events.map((event) => <Box component="span" key={event.name}><Box component="i" style={{ background: event.color }} />{event.name}: {event.value} ({Math.round((event.value / total) * 100)}%)</Box>)}</Box></Box>;
}
