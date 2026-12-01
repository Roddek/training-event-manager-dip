async function reindexDashboardCharts(models, charts) {
    const updates = charts
        .map((chart, order) => ({
            chart,
            order,
            updateOne: {
                filter: { _id: chart._id },
                update: { $set: { order } },
            },
        }))
        .filter(({ chart, order }) => chart.order !== order)
        .map(({ updateOne }) => ({ updateOne }));

    if (updates.length) {
        await models.RemoteDashboardChart.bulkWrite(updates);
    }
}

module.exports = reindexDashboardCharts;
