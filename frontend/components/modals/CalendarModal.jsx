import React, { useState } from 'react';
import { StyleSheet, View, TextInput } from 'react-native';
import { BaseModal } from './BaseModal';
import DropdownSelect from '../DropdownSelect';
import ColorPicker, {
    HueSlider,
    OpacitySlider,
    Panel1,
    PreviewText,
} from 'reanimated-color-picker';
import { Colors } from '@/constants/theme';
import { AXIOS_METHODS, doApiCall } from '@/hooks/useApi';
import { Calendar } from 'react-native-calendars';

export function CalendarModal({ onClose, data }) {

    return (
        <BaseModal visible={true} title="Select Date" closeLabel="Save" onClose={onClose} onConfirm={()=>{}}>
            <Calendar
                onDayPress={(day) => {
                    console.log('selected day', day);
                }}
            />
        </BaseModal>
    );
}
