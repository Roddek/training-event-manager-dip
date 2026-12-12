const { getDashboard } = require('../GetDashboard');

async function publishDashboardUpdate(req, models, currentDashboard) {
    const io = req?.app?.get?.('io');
    if (!io) return currentDashboard;
    const dashboard = currentDashboard || await getDashboard({ models });
    io.emit('dashboard:updated', dashboard);
    return dashboard;
}

module.exports = publishDashboardUpdate;
