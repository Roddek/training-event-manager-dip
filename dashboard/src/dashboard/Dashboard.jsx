import { useMemo } from 'react';
import Box from '@mui/material/Box';
import { useDashboard } from '../hooks/useDashboard.js';
import DashboardContent from './components/DashboardContent.jsx';
import DashboardHeader from './components/DashboardHeader.jsx';
import { useDashboardChartOrder } from './hooks/useDashboardChartOrder.js';

export default function Dashboard() {
    const { data, loading, error, refresh, appOnline, databaseOnline } = useDashboard();
    const charts = useMemo(() => data?.charts || [], [data]);
    const chartOrder = useDashboardChartOrder(charts, refresh);

    return (
        <Box component="main">
            <DashboardHeader appOnline={appOnline} databaseOnline={databaseOnline} />
            <DashboardContent
                data={data}
                loading={loading}
                error={error}
                refresh={refresh}
                chartOrder={chartOrder}
            />
        </Box>
    );
}
