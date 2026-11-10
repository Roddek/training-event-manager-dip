const { ValidationError } = require('./common/errors');

const DASHBOARD_KEY = 'local';
const CHART_TYPES = new Set(['bar', 'pie', 'muscle', 'fat']);
const MAX_DATA_POINTS = 2000;

function validateChart(chart) {
    if (!chart || typeof chart !== 'object') {
        throw new ValidationError('A chart payload is required');
    }
    if (
        typeof chart.instanceId !== 'string' ||
        chart.instanceId.length < 1 ||
        chart.instanceId.length > 120
    ) {
        throw new ValidationError('A valid chart instanceId is required');
    }
    if (!CHART_TYPES.has(chart.chartType)) {
        throw new ValidationError('Unsupported remote chart type');
    }
    if (typeof chart.title !== 'string' || chart.title.length < 1 || chart.title.length > 120) {
        throw new ValidationError('A valid chart title is required');
    }
    if (!Array.isArray(chart.data) || chart.data.length > MAX_DATA_POINTS) {
        throw new ValidationError('Chart data must be an array with at most 2000 points');
    }
    if (chart.config !== undefined && (!chart.config || typeof chart.config !== 'object')) {
        throw new ValidationError('Chart config must be an object');
    }

    return {
        instanceId: chart.instanceId,
        chartType: chart.chartType,
        title: chart.title,
        data: chart.data,
        config: chart.config || {},
    };
}

function serializeDashboard(document) {
    return {
        charts: [...(document?.charts || [])]
            .sort((first, second) => first.position.order - second.position.order)
            .map((chart) => ({
                instanceId: chart.instanceId,
                chartType: chart.chartType,
                title: chart.title,
                data: chart.data,
                config: chart.config,
                position: { order: chart.position.order },
            })),
    };
}

function createRemoteDashboard({ models }) {
    const getDashboard = async () => {
        const dashboard = await models.RemoteDashboard.findOne({ key: DASHBOARD_KEY }).lean();
        return serializeDashboard(dashboard);
    };

    const saveCharts = async (charts) => {
        const normalized = charts.map((chart, index) => ({
            ...chart,
            position: { order: index },
        }));
        const dashboard = await models.RemoteDashboard.findOneAndUpdate(
            { key: DASHBOARD_KEY },
            { $set: { charts: normalized } },
            { upsert: true, new: true, setDefaultsOnInsert: true },
        ).lean();
        return serializeDashboard(dashboard);
    };

    const addChart = async (payload) => {
        const chart = validateChart(payload);
        const current = await getDashboard();
        const charts = current.charts.filter((item) => item.instanceId !== chart.instanceId);
        return saveCharts([...charts, chart]);
    };

    const updateChart = async (payload) => {
        const chart = validateChart(payload);
        const current = await getDashboard();
        const index = current.charts.findIndex((item) => item.instanceId === chart.instanceId);
        if (index === -1) {
            throw new ValidationError('Remote chart instance does not exist');
        }
        current.charts[index] = { ...current.charts[index], ...chart };
        return saveCharts(current.charts);
    };

    const removeChart = async ({ instanceId }) => {
        if (typeof instanceId !== 'string' || instanceId.length < 1) {
            throw new ValidationError('A valid chart instanceId is required');
        }
        const current = await getDashboard();
        return saveCharts(current.charts.filter((chart) => chart.instanceId !== instanceId));
    };

    const reorderCharts = async ({ instanceIds }) => {
        if (
            !Array.isArray(instanceIds) ||
            instanceIds.some((instanceId) => typeof instanceId !== 'string')
        ) {
            throw new ValidationError('instanceIds must be an array of strings');
        }
        const current = await getDashboard();
        if (
            instanceIds.length !== current.charts.length ||
            new Set(instanceIds).size !== instanceIds.length ||
            !current.charts.every((chart) => instanceIds.includes(chart.instanceId))
        ) {
            throw new ValidationError('The reorder list must contain every remote chart once');
        }
        const byId = new Map(current.charts.map((chart) => [chart.instanceId, chart]));
        return saveCharts(instanceIds.map((instanceId) => byId.get(instanceId)));
    };

    return { getDashboard, addChart, updateChart, removeChart, reorderCharts };
}

module.exports = { createRemoteDashboard, validateChart };
