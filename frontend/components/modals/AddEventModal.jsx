import React, { useState } from 'react';
import { View, TextInput } from 'react-native';
import { BaseModal } from './BaseModal';
import DropdownSelect from '../dropdown-select';
import ColorPicker, { HueSlider, OpacitySlider, Panel1, PreviewText } from 'reanimated-color-picker';
import styles from '@/constants/styles';
import { Colors } from '@/constants/theme';
import { useApi } from '@/hooks/useApi';
// import { Dialog } from 'react-native-dialog';

export function AddEventModal({ onClose, data }) {
    const [tagColor, setTagColor] = useState(Colors.white);
    const [newEventName, setNewEventName] = useState('');
    const [selectedTagName, setSelectedTagName] = useState('');
    const [resultColor, setResultColor] = useState(Colors.white);
    console.log('data: ', data.tags);
    
  const saveEvent = () => {
    doApiCall(AXIOS_METHODS.POST,
      '/event',
      () => {
        eventsApiCall();
      },
      (errorMessage) => {
        console.log(errorMessage);
      },
      {
        name: newEventName,
        date: selectedDate,
        tag: {
          name: selectedTagName,
          color: tagColor,
        },
      }
    );
  }; 

    const handleSave = () => {
        if (data.tags?.saveEvent) {
        data.tags.saveEvent({ newEventName, selectedTagName, resultColor });
        }
        onClose();
    };
  
    const onColorPick = (color) => {
    const nextColor = data.normalizeHexColor(color.hex);
    setResultColor(nextColor);
    setTagColor(nextColor);
    };

    const onColorInputChange = (value) => {
    setResultColor(value);
    setTagColor(value);
    };
      
    const tagNames = useMemo(() => {
    if (!Array.isArray(data.tags)) {
        return [];
    }

    return data.tags.map((tag) => tag?.name).filter(Boolean);
    }, [data]);

    return (
        <BaseModal 
            visible={true} 
            title="Add Event" 
            closeLabel="Save" 
            onClose={handleSave}
        >        
            <View>
                <View style={styles.form.inputRow}>
                    <TextInput
                        style={styles.form.input}
                        placeholderTextColor={Colors.placeholder}
                        onChangeText={setNewEventName}
                        value={newEventName}
                        placeholder="Event Name"
                    />
                </View>
                <DropdownSelect initialItems={data.tags} placeholder="Select tag" onSelect={setSelectedTagName} />
                <View style={styles.form.inputRow}>
                    <TextInput
                        style={styles.form.input}
                        placeholderTextColor={Colors.placeholder}
                        onChangeText={onColorInputChange}
                        value={resultColor}
                        placeholder="Color"
                    />
                </View>
                <View style={styles.colorPicker.pickerContainer}>
                    <ColorPicker
                        value={resultColor}
                        sliderThickness={10}
                        thumbSize={24}
                        thumbShape="circle"
                        onCompleteJS={onColorPick}
                        style={styles.colorPicker.picker}
                        boundedThumb
                    >
                        <Panel1 style={styles.colorPicker.panelStyle} />
                        <HueSlider style={styles.colorPicker.sliderStyle} />
                        <OpacitySlider style={styles.colorPicker.sliderStyle} />

                        <PreviewText style={styles.colorPicker.previewTxt} />
                    </ColorPicker>
                </View>
            </View>
        </BaseModal>
    );
}