import Box from '@mui/material/Box';

export default function DashboardHeader({ appOnline, databaseOnline }) {
    return (
        <Box component="header">
            <Box component="div">
                <Box component="h1">Fitness dashboard</Box>
                <Box component="p">Remote charts from your mobile application</Box>
            </Box>
            <Box component="div" className="connection-status">
                <Box component="span">
                    <Box component="i" className={appOnline ? 'online' : 'offline'} />
                    app
                </Box>
                <Box component="span">
                    <Box component="i" className={databaseOnline ? 'online' : 'offline'} />
                    database
                </Box>
            </Box>
        </Box>
    );
}
