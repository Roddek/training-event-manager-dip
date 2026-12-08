import { Fragment } from 'react';
import Box from '@mui/material/Box';
import ChartCard from './ChartCard.jsx';

export default function ChartGrid({ data, refresh, chartOrder }) {
    const {
        visibleCharts,
        draggingId,
        dragPreview,
        dropIndicator,
        placedId,
        handleDragStart,
        handleDragMove,
        handleDragEnd,
    } = chartOrder;

    return (
        <Box component="section" className="grid">
            {visibleCharts.map((chart) => (
                <Fragment key={chart.id}>
                    <ChartCard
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
                        <Box
                            component="div"
                            className="drag-placeholder"
                            style={{
                                width: dragPreview?.width,
                                height: dragPreview?.height,
                            }}
                        />
                    ) : null}
                </Fragment>
            ))}
            {dropIndicator ? (
                <Box
                    component="div"
                    className="drop-indicator"
                    style={{
                        left: dropIndicator.left,
                        top: dropIndicator.top,
                        height: dropIndicator.height,
                    }}
                />
            ) : null}
            {dragPreview ? (
                <ChartCard
                    preview
                    chart={visibleCharts.find((chart) => chart.id === dragPreview.chartId)}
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
        </Box>
    );
}
