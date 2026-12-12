import { useRef, useState } from 'react';
import { updateDashboardOrder } from '../../services/dashboardService.js';
import { chartTitles } from '../chartTitles.js';

export function useDashboardChartOrder(charts, refresh) {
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
        setDragPreview({
            chartId,
            title: chartTitles[chart?.chartType],
            x: rect.left,
            y: rect.top,
            width: rect.width,
            height: rect.height,
        });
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

    return {
        visibleCharts,
        draggingId,
        dragPreview,
        dropIndicator,
        placedId,
        handleDragStart,
        handleDragMove,
        handleDragEnd,
    };
}
