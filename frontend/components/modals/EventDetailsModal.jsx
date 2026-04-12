import React from 'react';
import { Text } from 'react-native';
import { BaseModal } from './BaseModal';

export function EventDetailsModal({ onClose, data }) {
  return (
    <BaseModal 
      visible={true} 
      title={data?.selectedEventLabel} 
      closeLabel="Close" 
      onClose={onClose}
    >
      <Text>
        {data?.selectedDate}
        {'\n'}
        {data?.selectedTagName}
      </Text>
    </BaseModal>
  );
}