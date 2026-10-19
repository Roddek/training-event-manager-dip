import React from 'react';
import { BaseModal } from './BaseModal';
import { Calendar } from 'react-native-calendars';

export function CalendarModal({ onClose, data }) {
    return (
        <BaseModal
            visible={true}
            title={data?.title ?? 'Select Date'}
            closeLabel="Close"
            onClose={onClose}
            onConfirm={onClose}
        >
            <Calendar
                onDayPress={(day) => {
                    data?.onDateSelected?.(day?.dateString);
                    onClose();
                }}
            />
        </BaseModal>
    );
}
