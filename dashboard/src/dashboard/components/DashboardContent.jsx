import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ChartGrid from './ChartGrid.jsx';

export default function DashboardContent({ data, loading, error, refresh, chartOrder }) {
    if (loading && !data) {
        return <Box component="div" className="status">Loading dashboard...</Box>;
    }

    if (error && !data) {
        return (
            <Box component="div" className="status error">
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
            </Box>
        );
    }

    if (chartOrder.visibleCharts.length === 0) {
        return (
            <Box component="div" className="status">
                No charts have been selected on the mobile application.
            </Box>
        );
    }

    return (
        <ChartGrid
            data={data}
            refresh={refresh}
            chartOrder={chartOrder}
        />
    );
}
