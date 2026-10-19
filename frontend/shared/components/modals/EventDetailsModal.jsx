import React from 'react';
import { Text } from 'react-native';
import { BaseModal } from './BaseModal';
import { formatDateYMD } from '@/shared/constants/date';

export function EventDetailsModal({ onClose, data }) {
    return (
        <BaseModal
            visible={true}
            title={data?.selectedEventLabel}
            closeLabel="Close"
            onClose={onClose}
        >
            <Text>
                {formatDateYMD(data?.selectedDate)}
                {'\n'}
                {data?.selectedTagName}
            </Text>
        </BaseModal>
    );
}
