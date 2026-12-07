import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/shared/constants/theme';
import { formatDateYMD } from '@/shared/constants/date';

const rowStyles = StyleSheet.create({
    dayRow: {
        height: 73,
        backgroundColor: Colors.white,
        borderRadius: 14,
        paddingHorizontal: 12,
        overflow: 'hidden',
    },
    currentDayRow: {
        borderColor: Colors.currentDay,
        borderWidth: 1,
    },
    dayHeader: {
        flexDirection: 'row',
        alignItems: 'baseline',
        justifyContent: 'space-between',
        marginBottom: 0,
    },
    weekdayText: {
        fontSize: 15,
        fontWeight: '700',
        color: Colors.black,
    },
    dateText: {
        fontSize: 12,
        fontWeight: '600',
        color: Colors.subtitle,
    },
    currentDayText: {
        color: Colors.currentDay,
    },
    noEventsText: {
        fontSize: 12,
        color: Colors.subtitle,
    },
    eventRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    tagDot: {
        width: 14,
        height: 14,
        borderRadius: 7,
        borderWidth: 1,
        borderColor: 'rgba(15, 23, 42, 0.08)',
    },
    eventNameText: {
        fontSize: 14,
        fontWeight: '700',
        color: Colors.title,
    },
    tagNameText: {
        fontSize: 12,
        fontWeight: '600',
        color: Colors.subtitle,
    },
});

export function EventDayRow({
    dateKey,
    weekdayLabel,
    isCurrentDay,
    dayEvent,
    normalizeHexColor,
    onPress,
    onLongPress,
    delayLongPress = 350,
}) {
    const formattedDate = formatDateYMD(dateKey) || dateKey;
    const eventName = dayEvent?.name ?? '';
    const tagName = dayEvent?.tag?.name ?? '';
    const tagColor = normalizeHexColor?.(dayEvent?.tag?.color) ?? Colors.white;

    return (
        <Pressable
            accessibilityRole="button"
            style={[rowStyles.dayRow, isCurrentDay && rowStyles.currentDayRow]}
            onPress={onPress}
            onLongPress={onLongPress}
            delayLongPress={delayLongPress}
        >
            <View style={rowStyles.dayHeader}>
                <Text style={[rowStyles.weekdayText, isCurrentDay && rowStyles.currentDayText]}>
                    {weekdayLabel}
                </Text>
                <Text style={[rowStyles.dateText, isCurrentDay && rowStyles.currentDayText]}>
                    {formattedDate}
                </Text>
            </View>

            {!dayEvent ? (
                <Text style={rowStyles.noEventsText}>—</Text>
            ) : (
                <View style={rowStyles.eventRow}>
                    <View style={[rowStyles.tagDot, { backgroundColor: tagColor }]} />
                    <View>
                        <Text style={rowStyles.eventNameText}>{eventName}</Text>
                        <Text style={rowStyles.tagNameText}>{tagName}</Text>
                    </View>
                </View>
            )}
        </Pressable>
    );
}
