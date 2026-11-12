import { Colors } from '@/shared/constants/theme';

export const style = {
    container: {
        padding: 0,
        flex: 1,
        backgroundColor: Colors.background,
    },
    scrollView: {
        padding: 8,
        paddingTop: 40,
        flex: 1,
    },
    goalContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 8,
        alignItems: 'flex-end',
    },
    goalField: {
        width: '32%',
        minWidth: 0,
    },
    calendarButton: {
        width: '32%',
        minHeight: 40,
        borderRadius: 8,
        backgroundColor: Colors.unitBadgeBg,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        paddingHorizontal: 6,
        marginBottom: 14,
        overflow: 'hidden',
    },
    calendarButtonPressed: {
        opacity: 0.85,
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
    targetDateText: {
        color: Colors.otherText,
        fontSize: 12,
        flexShrink: 1,
    },
    saveButton: {
        height: 26,
        marginHorizontal: 40,
        marginBottom: 8,
    },
    goalCardSpacing: {
        marginBottom: 12,
    },
    goalTitle: {
        color: Colors.title,
        fontSize: 16,
        fontWeight: '700',
    },
};