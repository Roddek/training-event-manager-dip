import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { Colors } from '@/shared/constants/theme';

const dropdownSelectStyles = StyleSheet.create({
    container: {
        width: '100%',
        marginBottom: 5,
        position: 'relative',
        zIndex: 50,
        elevation: 50,
    },
    containerOpen: {
        zIndex: 9999,
        elevation: 9999,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
    },
    inputPressable: {
        flex: 1,
    },
    input: {
        flex: 1,
        height: 40,
        minHeight: 40,
        borderWidth: 1,
        borderColor: Colors.inputBorder,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 0,
        textAlignVertical: 'center',
        backgroundColor: Colors.white,
        color: Colors.title,
    },
    modalOverlay: {
        flex: 1,
    },
    dropdownModal: {
        position: 'absolute',
        backgroundColor: Colors.white,
        borderRadius: 8,
        overflow: 'hidden',
        zIndex: 9999,
        elevation: 9999,
    },
    dropdown: {
        position: 'absolute',
        top: 40,
        left: 0,
        right: 0,
        backgroundColor: Colors.white,
        borderRadius: 8,
        overflow: 'hidden',
        zIndex: 9999,
        elevation: 9999,
    },
    list: {
        maxHeight: 170,
    },
    itemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    itemButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 12,
    },
    itemText: {
        fontSize: 14,
        color: '#1e293b',
    },
    deleteButton: {
        width: 36,
        height: 36,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 4,
    },
    deleteText: {
        color: '#ef4444',
        fontWeight: '700',
        fontSize: 14,
    },
    emptyText: {
        padding: 12,
        color: '#64748b',
        fontSize: 13,
    },
    tagColor: {
        width: 16,
        height: 16,
        borderRadius: 8,
        marginRight: 8,
    },
});

export default function DropdownSelect({
    initialItems = [],
    placeholder = 'Select an item',
    onSelect,
    value = undefined,
    readOnly = false,
    searchable = true,
    allowDelete = true,
    showColorDot = true,
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [items, setItems] = useState(initialItems);
    const [selectedValue, setSelectedValue] = useState(null);
    const [anchor, setAnchor] = useState(null);
    const inputWrapperRef = useRef(null);
    const blurCloseTimeoutRef = useRef(null);

    const isSelectMode = readOnly || !searchable;

    useEffect(() => {
        if (!Array.isArray(initialItems)) {
            setItems([]);
            return;
        }
        setItems(initialItems);
    }, [initialItems]);

    useEffect(() => {
        if (typeof value === 'string') {
            setSearch(value);
        }
    }, [value]);

    const filteredItems = useMemo(() => {
        const normalized = search?.trim().toLowerCase();

        if (!Array.isArray(items)) {
            return [];
        }

        // Default list: show everything (so tags appear immediately)
        if (!normalized || readOnly || !searchable) {
            return items;
        }

        return items.filter((item) => {
            if (!item?.name) {
                return false;
            }
            return item.name.toLowerCase().includes(normalized);
        });
    }, [items, search, readOnly, searchable]);

    const closeDropdown = () => {
        if (blurCloseTimeoutRef.current) {
            clearTimeout(blurCloseTimeoutRef.current);
            blurCloseTimeoutRef.current = null;
        }
        setIsOpen(false);
    };

    const openModalDropdown = () => {
        inputWrapperRef.current?.measureInWindow?.((x, y, width, height) => {
            setAnchor({ x, y, width, height });
            setIsOpen(true);
        });
    };

    const handleSelect = (item) => {
        if (blurCloseTimeoutRef.current) {
            clearTimeout(blurCloseTimeoutRef.current);
            blurCloseTimeoutRef.current = null;
        }

        setSelectedValue(item);
        setSearch(item?.name ?? '');
        setIsOpen(false);
        onSelect?.(item);
    };

    const handleDelete = (itemToDelete) => {
        setItems((previousItems) => previousItems.filter((item) => item !== itemToDelete));

        if (selectedValue === itemToDelete) {
            setSelectedValue(null);
            onSelect?.(null);
        }
    };

    const handleChangeText = (text) => {
        setSearch(text);
        onSelect?.(text);
    };

    const renderItems = () => {
        if (filteredItems.length === 0) {
            return <Text style={dropdownSelectStyles.emptyText}>No matches found</Text>;
        }

        return filteredItems.map((item) => (
            <View key={item.name} style={dropdownSelectStyles.itemRow}>
                <TouchableOpacity
                    style={dropdownSelectStyles.itemButton}
                    onPress={() => handleSelect(item)}
                >
                    {showColorDot && (
                        <View
                            style={[dropdownSelectStyles.tagColor, { backgroundColor: item.color }]}
                        />
                    )}
                    <Text style={dropdownSelectStyles.itemText}>{item.name}</Text>
                </TouchableOpacity>
                {allowDelete && (
                    <TouchableOpacity
                        style={dropdownSelectStyles.deleteButton}
                        onPress={() => handleDelete(item)}
                    >
                        <Text style={dropdownSelectStyles.deleteText}>X</Text>
                    </TouchableOpacity>
                )}
            </View>
        ));
    };

    return (
        <View
            style={[
                dropdownSelectStyles.container,
                isOpen && !isSelectMode ? dropdownSelectStyles.containerOpen : null,
            ]}
        >
            <View style={dropdownSelectStyles.inputRow}>
                <View ref={inputWrapperRef} style={dropdownSelectStyles.inputPressable}>
                    {isSelectMode ? (
                        <TouchableOpacity activeOpacity={0.9} onPress={openModalDropdown}>
                            <View pointerEvents="none">
                                <TextInput
                                    style={dropdownSelectStyles.input}
                                    placeholder={placeholder}
                                    placeholderTextColor={Colors.placeholder}
                                    value={search}
                                    editable={false}
                                />
                            </View>
                        </TouchableOpacity>
                    ) : (
                        <TextInput
                            style={dropdownSelectStyles.input}
                            placeholder={placeholder}
                            placeholderTextColor={Colors.placeholder}
                            value={search}
                            editable={!readOnly && searchable}
                            onChangeText={(text) => {
                                handleChangeText(text);
                                setIsOpen(true);
                            }}
                            onFocus={() => {
                                if (blurCloseTimeoutRef.current) {
                                    clearTimeout(blurCloseTimeoutRef.current);
                                    blurCloseTimeoutRef.current = null;
                                }
                                setIsOpen(true);
                            }}
                            onBlur={() => {
                                // Delay close slightly so taps on the list can register.
                                blurCloseTimeoutRef.current = setTimeout(() => {
                                    setIsOpen(false);
                                    blurCloseTimeoutRef.current = null;
                                }, 200);
                            }}
                            autoCorrect={false}
                            autoComplete="off"
                        />
                    )}
                </View>
            </View>

            {isSelectMode ? (
                <Modal
                    visible={isOpen}
                    transparent
                    animationType="none"
                    onRequestClose={closeDropdown}
                >
                    <Pressable style={dropdownSelectStyles.modalOverlay} onPress={closeDropdown}>
                        <Pressable
                            onPress={() => {}}
                            style={[
                                dropdownSelectStyles.dropdownModal,
                                anchor
                                    ? {
                                          top: anchor.y + anchor.height,
                                          left: anchor.x,
                                          width: anchor.width,
                                      }
                                    : null,
                            ]}
                        >
                            <ScrollView
                                style={dropdownSelectStyles.list}
                                keyboardShouldPersistTaps="handled"
                                nestedScrollEnabled
                            >
                                {renderItems()}
                            </ScrollView>
                        </Pressable>
                    </Pressable>
                </Modal>
            ) : isOpen ? (
                <View
                    style={dropdownSelectStyles.dropdown}
                    onTouchStart={() => {
                        if (blurCloseTimeoutRef.current) {
                            clearTimeout(blurCloseTimeoutRef.current);
                            blurCloseTimeoutRef.current = null;
                        }
                    }}
                >
                    <ScrollView
                        style={dropdownSelectStyles.list}
                        keyboardShouldPersistTaps="handled"
                        nestedScrollEnabled
                    >
                        {renderItems()}
                    </ScrollView>
                </View>
            ) : null}
        </View>
    );
}
