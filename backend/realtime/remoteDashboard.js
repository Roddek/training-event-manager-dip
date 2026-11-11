const RemoteDashboard = require('../models/RemoteDashboard');

const CHART_TYPES = new Set(['bar', 'pie', 'muscle', 'fat']);

function normalizeChart(chart, order) {
    if (!chart || typeof chart.instanceId !== 'string' || !CHART_TYPES.has(chart.chartType)) {
        throw new Error('Invalid remote chart');
    }

    return {
        instanceId: chart.instanceId,
        chartType: chart.chartType,
        title: typeof chart.title === 'string' ? chart.title : chart.chartType,
        data: chart.data && typeof chart.data === 'object' ? chart.data : {},
        order,
    };
}

async function readState() {
    const dashboard = await RemoteDashboard.findById('default').lean();
    return {
        charts: (dashboard?.charts || []).sort((first, second) => first.order - second.order),
    };
}

async function writeCharts(charts) {
    await RemoteDashboard.findByIdAndUpdate(
        'default',
        { charts },
        { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    return { charts };
}

function registerRemoteDashboard(io) {
    io.on('connection', async (socket) => {
        socket.emit('remoteDashboard:state', await readState());

        socket.on('remoteDashboard:requestState', async (ack) => {
            try {
                const state = await readState();
                ack?.({ ok: true, state });
            } catch (error) {
                ack?.({ ok: false, error: error.message });
            }
        });

        socket.on('remoteDashboard:addChart', async (chart, ack) => {
            try {
                const state = await readState();
                if (state.charts.some((item) => item.instanceId === chart?.instanceId)) {
                    ack?.({ ok: true, state });
                    return;
                }
                const next = [...state.charts, normalizeChart(chart, state.charts.length)];
                const nextState = await writeCharts(next);
                io.emit('remoteDashboard:state', nextState);
                ack?.({ ok: true, state: nextState });
            } catch (error) {
                ack?.({ ok: false, error: error.message });
            }
        });

        socket.on('remoteDashboard:updateChart', async (chart, ack) => {
            try {
                const state = await readState();
                const index = state.charts.findIndex(
                    (item) => item.instanceId === chart?.instanceId,
                );
                if (index === -1) {
                    throw new Error('Remote chart not found');
                }
                const next = [...state.charts];
                next[index] = normalizeChart(chart, next[index].order);
                const nextState = await writeCharts(next);
                io.emit('remoteDashboard:state', nextState);
                ack?.({ ok: true, state: nextState });
            } catch (error) {
                ack?.({ ok: false, error: error.message });
            }
        });

        socket.on('remoteDashboard:removeChart', async ({ instanceId } = {}, ack) => {
            try {
                const state = await readState();
                const next = state.charts
                    .filter((chart) => chart.instanceId !== instanceId)
                    .map((chart, order) => ({ ...chart, order }));
                const nextState = await writeCharts(next);
                io.emit('remoteDashboard:state', nextState);
                ack?.({ ok: true, state: nextState });
            } catch (error) {
                ack?.({ ok: false, error: error.message });
            }
        });

        socket.on('remoteDashboard:reorderCharts', async (instanceIds, ack) => {
            try {
                const state = await readState();
                const positions = new Map(instanceIds.map((id, index) => [id, index]));
                const next = state.charts
                    .slice()
                    .sort(
                        (first, second) =>
                            (positions.get(first.instanceId) ?? Number.MAX_SAFE_INTEGER) -
                            (positions.get(second.instanceId) ?? Number.MAX_SAFE_INTEGER),
                    )
                    .map((chart, order) => ({ ...chart, order }));
                const nextState = await writeCharts(next);
                io.emit('remoteDashboard:state', nextState);
                ack?.({ ok: true, state: nextState });
            } catch (error) {
                ack?.({ ok: false, error: error.message });
            }
        });
    });
}

module.exports = registerRemoteDashboard;
