import React, { useState } from 'react';
import { StyleSheet, View, TextInput } from 'react-native';
import { Snackbar } from 'react-native-paper';
import { BaseModal } from './BaseModal';
import DropdownSelect from '../DropdownSelect';
import ColorPicker, {
    HueSlider,
    OpacitySlider,
    Panel1,
    PreviewText,
} from 'reanimated-color-picker';
import { Colors } from '@/shared/constants/theme';
import { AXIOS_METHODS, doApiCall } from '@/hooks/useApi';

const addEventStyles = StyleSheet.create({
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
        marginBottom: 5,
    },
    input: {
        flex: 1,
        height: 40,
        borderWidth: 1,
        borderColor: Colors.inputBorder,
        borderRadius: 8,
        paddingHorizontal: 12,
        backgroundColor: Colors.white,
        color: Colors.title,
    },
    snackbarWrapper: {
        bottom: 56,
        left: 0,
        right: 0,
    },
});

const colorPickerStyles = StyleSheet.create({
    picker: {
        gap: 20,
    },
    pickerContainer: {
        alignSelf: 'center',
        width: 300,
        backgroundColor: 'transparent',
        paddingHorizontal: 28,
        paddingVertical: 5,
    },
    panelStyle: {
        borderRadius: 16,
        shadowColor: Colors.black,
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    sliderStyle: {
        borderRadius: 20,
        shadowColor: Colors.black,
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    previewTxt: {
        color: Colors.subtitle,
        fontFamily: 'Quicksand',
    },
});

export function AddEventModal({ onClose, data }) {
    const [newEventName, setNewEventName] = useState('');
    const [selectedTagName, setSelectedTagName] = useState('');
    const [selectedTagColor, setSelectedTagColor] = useState(Colors.white);
    const [errorMessage, setErrorMessage] = useState(null);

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
                    reject(errorMessage);
                },
                payload,
            );
        });
    };

const handleSave = async () => {
    setErrorMessage(null);
    try {
        await saveEvent();
        onClose();
    } catch (error) {
        console.log('Error saving event:', error);
        setErrorMessage('An error occured, please try again');
    }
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
            onClose={onClose}
            onConfirm={handleSave}
        >
            <View>
                <View style={addEventStyles.inputRow}>
                    <TextInput
                        style={addEventStyles.input}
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
                <View style={addEventStyles.inputRow}>
                    <TextInput
                        style={addEventStyles.input}
                        placeholderTextColor={Colors.placeholder}
                        onChangeText={onColorInputChange}
                        value={selectedTagColor}
                        placeholder="Color"
                    />
                </View>
                <View style={colorPickerStyles.pickerContainer}>
                    <ColorPicker
                        value={selectedTagColor}
                        sliderThickness={10}
                        thumbSize={24}
                        thumbShape="circle"
                        onCompleteJS={onColorPick}
                        style={colorPickerStyles.picker}
                        boundedThumb
                    >
                        <Panel1 style={colorPickerStyles.panelStyle} />
                        <HueSlider style={colorPickerStyles.sliderStyle} />
                        <OpacitySlider style={colorPickerStyles.sliderStyle} />
                        <PreviewText style={colorPickerStyles.previewTxt} />
                    </ColorPicker>
                </View>
            </View>
            <Snackbar
                visible={Boolean(errorMessage)}
                onDismiss={() => setErrorMessage(null)}
                duration={4000}
                wrapperStyle={addEventStyles.snackbarWrapper}
                testID="add-event-error-toast"
            >
                {errorMessage}
            </Snackbar>
        </BaseModal>
    );
}
