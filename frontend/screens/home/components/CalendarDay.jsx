import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors } from '@/shared/constants/theme';

const calendarDayStyles = StyleSheet.create({
    dayContainer: {
        width: 42,
        height: 45,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.white,
    },
    emptyDay: {
        width: 42,
        height: 45,
        borderRadius: 10,
        backgroundColor: 'transparent',
    },
    currentDayContainer: {
        borderColor: Colors.currentDay,
        borderWidth: 1,
    },
    currentDayText: {
        color: Colors.currentDay,
    },
    dayNumber: {
        fontSize: 15,
        fontWeight: '700',
        color: Colors.black,
        textAlign: 'center',
    },
    dayLabel: {
        fontSize: 8,
        color: Colors.black,
        textAlign: 'center',
        width: '100%',
    },
    dayDisabled: {
        color: Colors.otherMonthDay,
    },
});

export function CalendarDay({
    date,
    state,
    currentDate,
    dayMetaByDate,
    normalizeHexColor,
    openInfoModal,
    openAddEventModal,
    ...touchableProps
}) {
    if (!date) {
        return <View style={calendarDayStyles.emptyDay} />;
    }

    const dateKey = date.dateString;
    const isCurrentDate = dateKey === currentDate;
    const isDisabled = state === 'disabled';
    const dayMeta = dayMetaByDate[dateKey];
    const label = dayMeta?.label ?? '—';
    const cellColor = dayMeta?.color ?? Colors.white;
    const safeCellColor = normalizeHexColor?.(cellColor) ?? Colors.white;

    return (
        <TouchableOpacity
            {...touchableProps}
            onPress={() => openInfoModal(label, dateKey)}
            onLongPress={() => openAddEventModal(label, dateKey)}
            style={[
                calendarDayStyles.dayContainer,
                { backgroundColor: safeCellColor },
                isCurrentDate && calendarDayStyles.currentDayContainer,
            ]}
        >
            <Text
                style={[
                    calendarDayStyles.dayNumber,
                    isDisabled && calendarDayStyles.dayDisabled,
                    isCurrentDate && calendarDayStyles.currentDayText,
                ]}
            >
                {date.day}
            </Text>
            <Text
                style={[
                    calendarDayStyles.dayLabel,
                    isDisabled && calendarDayStyles.dayDisabled,
                    isCurrentDate && calendarDayStyles.currentDayText,
                ]}
                numberOfLines={1}
                ellipsizeMode="tail"
            >
                {label}
            </Text>
        </TouchableOpacity>
    );
}
