import React, { useState } from 'react';
import { View, TextInput } from 'react-native';
import { BaseModal } from './BaseModal';
import DropdownSelect from '../dropdown-select';
import ColorPicker, { HueSlider, OpacitySlider, Panel1, PreviewText } from 'reanimated-color-picker';
import styles from '@/constants/styles';
import { Colors } from '@/constants/theme';
import { AXIOS_METHODS, doApiCall } from '@/hooks/useApi';
// import { Dialog } from 'react-native-dialog';

export function AddEventModal({ onClose, data }) {
  const [newEventName, setNewEventName] = useState('');
  const [selectedTagName, setSelectedTagName] = useState('');
  const [selectedTagColor, setSelectedTagColor] = useState(Colors.white);
    
  const saveEvent = () => {
    return new Promise((resolve, reject) => {
      const payload = {
        name: newEventName,
        date: data.selectedDate,
        tag: {
          name: selectedTagName,
          color: selectedTagColor,
        },
      };

      doApiCall(
        AXIOS_METHODS.POST,
        '/event',
        () => {
          if (typeof data?.reloadEvents === 'function') {
            data.reloadEvents();
          }
          resolve();
        },
        (errorMessage) => {
          console.log('Error saving event:', errorMessage);
          reject(errorMessage);
        },
        payload
      );
    });
  };

  const handleSave = async () => {
    await saveEvent();
    onClose();
  };
  
    const onColorPick = (color) => {
      const nextColor = data.normalizeHexColor(color.hex);
      setSelectedTagColor(nextColor);
    };

    const onColorInputChange = (value) => {
    setSelectedTagColor(value);
    };

    const handleTagSelect = (value) => {
      if (!value) {
        setSelectedTagName('');
        return;
      }

      if (typeof value === 'string') {
        setSelectedTagName(value);
        return;
      }

      const name = value.name ?? '';
      const color = value.color ?? Colors.white;
      setSelectedTagName(name);
      setSelectedTagColor(color);
    };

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
                <DropdownSelect
                  initialItems={data.tags}
                  placeholder="Select tag"
                  onSelect={handleTagSelect}
                />
                <View style={styles.form.inputRow}>
                    <TextInput
                        style={styles.form.input}
                        placeholderTextColor={Colors.placeholder}
                        onChangeText={onColorInputChange}
                        value={selectedTagColor}
                        placeholder="Color"
                    />
                </View>
                <View style={styles.colorPicker.pickerContainer}>
                    <ColorPicker
                        value={selectedTagColor}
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