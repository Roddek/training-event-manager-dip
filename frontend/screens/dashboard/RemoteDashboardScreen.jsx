import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Text, View } from 'react-native';
import { TrackChart } from '@/screens/track/components/TrackChart';
import { Colors, Fonts } from '@/shared/constants/theme';
import {
    requestRemoteDashboardState,
    subscribeRemoteDashboard,
    subscribeRemoteDashboardState,
} from '@/services/remoteDashboard';

const styles = {
    container: { flex: 1, backgroundColor: Colors.background },
    header: {
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 28,
        paddingTop: 24,
        paddingBottom: 16,
    },
    title: { color: Colors.title, fontFamily: Fonts.sans, fontSize: 28, fontWeight: '800' },
    status: { color: Colors.subtitle, fontFamily: Fonts.sans, fontSize: 14 },
    content: { paddingHorizontal: 24, paddingBottom: 24 },
    card: { flex: 1, margin: 8, minWidth: 360 },
    empty: { alignItems: 'center', padding: 48 },
    emptyText: { color: Colors.subtitle, fontFamily: Fonts.sans, fontSize: 16 },
};

export function RemoteDashboardScreen() {
    const [charts, setCharts] = useState([]);
    const [connection, setConnection] = useState('connecting');

    useEffect(() => {
        const unsubscribeConnection = subscribeRemoteDashboard(setConnection);
        const unsubscribeState = subscribeRemoteDashboardState((state) =>
            setCharts(state?.charts || []),
        );
        requestRemoteDashboardState().catch(() => setConnection('disconnected'));
        return () => {
            unsubscribeConnection();
            unsubscribeState();
        };
    }, []);

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Training dashboard</Text>
                <Text style={styles.status}>
                    {connection === 'connected' ? 'Connected' : connection}
                </Text>
            </View>
            {charts.length === 0 ? (
                <View style={styles.empty}>
                    <Text style={styles.emptyText}>No charts have been sent to this dashboard.</Text>
                </View>
            ) : (
                <FlatList
                    contentContainerStyle={styles.content}
                    data={charts}
                    keyExtractor={(item) => item.instanceId}
                    numColumns={2}
                    renderItem={({ item }) => (
                        <View style={styles.card}>
                            <TrackChart
                                {...item.data}
                                chart={item.chartType}
                                key={item.instanceId}
                                readOnly
                                onCurrentBodyWeightInputChange={() => {}}
                                onSaveCurrentBodyWeight={() => {}}
                                onRevertCurrentBodyWeight={() => {}}
                                onSaveCurrentFatMass={() => {}}
                                onRevertCurrentFatMass={() => {}}
                                onMuscleMonthsChange={() => {}}
                                onLineChartTouchStart={() => {}}
                                onLineChartTouchEnd={() => {}}
                            />
                        </View>
                    )}
                    ListEmptyComponent={<ActivityIndicator color={Colors.buttonPrimary} />}
                />
            )}
        </View>
    );
}
