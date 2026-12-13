import { Colors } from '@/shared/constants/theme';

export const style = {
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    contentContainer: {
        padding: 20,
        paddingTop: 20,
        paddingBottom: 16,
    },
    metricsRow: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 10,
    },
    metricCard: {
        backgroundColor: Colors.white,
        borderRadius: 20,
        flex: 1,
        minWidth: 0,
        paddingHorizontal: 14,
        paddingVertical: 8,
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
        paddingHorizontal: 20,
        paddingVertical: 14,
    },
    goalHeader: {
        alignItems: 'center',
        flexDirection: 'row',
        marginBottom: 12,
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
        marginBottom: 8,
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
        flexBasis: 110,
        flexGrow: 0,
        flexShrink: 0,
        width: 104,
        minHeight: 56,
        borderRadius: 14,
        backgroundColor: Colors.unitBadgeBg,
        flexDirection: 'row',
        gap: 4,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 14,
        paddingHorizontal: 6,
        overflow: 'hidden',
    },
    calendarButtonPressed: {
        opacity: 0.85,
    },
    targetDateText: {
        color: Colors.title,
        fontSize: 12,
        fontWeight: '600',
        flexShrink: 1,
        textAlign: 'center',
    },
    saveButton: {
        height: 48,
        borderRadius: 12,
        marginBottom: 12,
    },
    goalCardSpacing: {
        marginBottom: 10,
    },
    etaText: {
        color: Colors.subtitle,
        flex: 1,
        fontSize: 14,
        lineHeight: 21,
    },
    etaMessageRow: {
        alignItems: 'flex-start',
        flexDirection: 'row',
        gap: 8,
    },
    additionalInfoButton: {
        padding: 2,
    },
    additionalInfoText: {
        color: Colors.subtitle,
        fontSize: 14,
        lineHeight: 21,
    },
    errorText: {
        color: '#b91c1c',
        fontSize: 13,
        marginBottom: 12,
    },
    snackbarWrapper: {
        bottom: 0,
        left: 0,
        right: 0,
    },
    snackbarError: {
        backgroundColor: '#b91c1c',
    },
};