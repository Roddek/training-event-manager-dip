import { Colors } from '@/shared/constants/theme';

export const style = {
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    scrollView: {
        flex: 1,
    },
    contentContainer: {
        padding: 20,
        paddingTop: 40,
        // paddingBottom: 112,
        paddingBottom: 32,
    },
    metricsRow: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 16,
    },
    metricCard: {
        backgroundColor: Colors.white,
        borderRadius: 20,
        flex: 1,
        minWidth: 0,
        paddingHorizontal: 14,
        paddingVertical: 13,
    },
    metricLabel: {
        color: Colors.subtitle,
        fontSize: 13,
        marginBottom: 3,
    },
    metricValue: {
        color: Colors.title,
        fontSize: 20,
        fontWeight: '800',
    },
    goalCard: {
        backgroundColor: Colors.white,
        borderRadius: 24,
        padding: 20,
    },
    goalHeader: {
        alignItems: 'center',
        flexDirection: 'row',
        marginBottom: 22,
    },
    goalIcon: {
        alignItems: 'center',
        backgroundColor: '#eef2ff',
        borderRadius: 22,
        height: 44,
        justifyContent: 'center',
        marginRight: 12,
        width: 44,
    },
    goalHeaderText: {
        flex: 1,
        minWidth: 0,
    },
    goalTitle: {
        color: Colors.title,
        fontSize: 18,
        fontWeight: '800',
    },
    calculatedText: {
        color: Colors.subtitle,
        fontSize: 13,
        marginTop: 2,
    },
    statusBadge: {
        borderRadius: 18,
        marginLeft: 8,
        paddingHorizontal: 8,
        paddingVertical: 7,
    },
    statusText: {
        fontSize: 11,
        fontWeight: '700',
    },
    fieldsRow: {
        alignItems: 'flex-end',
        flexDirection: 'row',
        gap: 8,
        marginBottom: 14,
    },
    goalField: {
        flex: 1,
        minWidth: 0,
    },
    goalInput: {
        backgroundColor: Colors.white,
        borderColor: Colors.inputBorder,
        borderRadius: 14,
        borderWidth: 1,
        color: Colors.title,
        height: 56,
        minWidth: 0,
        paddingHorizontal: 14,
    },
    calendarButton: {
        flexBasis: 52,
        flexGrow: 0,
        flexShrink: 0,
        width: 52,
        minHeight: 56,
        borderRadius: 14,
        backgroundColor: Colors.unitBadgeBg,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 14,
        overflow: 'hidden',
    },
    calendarButtonPressed: {
        opacity: 0.85,
    },
    /*
    targetDateText: {
        color: Colors.title,
        fontSize: 13,
        fontWeight: '600',
        flexShrink: 1,
    },
    */
    saveButton: {
        height: 54,
        borderRadius: 14,
        marginBottom: 24,
    },
    goalCardSpacing: {
        marginBottom: 16,
    },
    timeline: {
        marginBottom: 24,
    },
    timelineTrack: {
        backgroundColor: '#e2e8f0',
        borderRadius: 4,
        height: 8,
        overflow: 'visible',
        position: 'relative',
    },
    timelineProgress: {
        backgroundColor: Colors.buttonPrimary,
        borderRadius: 4,
        height: 8,
    },
    timelineMarker: {
        backgroundColor: Colors.white,
        borderColor: Colors.buttonPrimary,
        borderRadius: 8,
        borderWidth: 3,
        height: 16,
        marginLeft: -8,
        marginTop: -4,
        position: 'absolute',
        top: 0,
        width: 16,
    },
    /*
    timelineMarkerPending: {
        borderColor: '#94a3b8',
    },
    */
    timelineLabels: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 9,
    },
    timelineLabel: {
        color: Colors.subtitle,
        fontSize: 12,
    },
    timelineEta: {
        color: Colors.buttonPrimary,
        fontSize: 12,
        fontWeight: '800',
    },
    timelineEtaPending: {
        color: Colors.subtitle,
    },
    etaText: {
        color: Colors.subtitle,
        fontSize: 14,
        lineHeight: 21,
    },
    /*
    emptyState: {
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingTop: 44,
    },
    emptyTitle: {
        color: Colors.title,
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 8,
        textAlign: 'center',
    },
    emptyText: {
        color: Colors.subtitle,
        fontSize: 14,
        lineHeight: 21,
        textAlign: 'center',
    },
    */
    errorText: {
        color: '#b91c1c',
        fontSize: 13,
        marginBottom: 12,
    },
    /*
    Previous dropdown/FAB styles are kept commented out:
    container: { padding: 0 },
    scrollView: { padding: 8, paddingTop: 40, flex: 1 },
    goalContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 8,
        alignItems: 'flex-end',
    },
    goalField: { width: '32%', minWidth: 0 },
    calendarButton: {
        width: '32%',
        minHeight: 40,
        borderRadius: 8,
        paddingHorizontal: 6,
        marginBottom: 14,
    },
    fab: {
        position: 'absolute',
        right: 16,
        bottom: 16,
        backgroundColor: Colors.buttonPrimary,
    },
    etaText: {
        color: Colors.otherText,
        fontSize: 12,
        paddingLeft: 8,
        marginBottom: 8,
    },
    targetDateText: { color: Colors.otherText, fontSize: 12, flexShrink: 1 },
    saveButton: { height: 26, marginHorizontal: 40, marginBottom: 8 },
    goalCardSpacing: { marginBottom: 12 },
    goalTitle: { color: Colors.title, fontSize: 16, fontWeight: '700' },
    */
};