import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Colors } from '@/constants/theme';
import styles from '@/constants/styles';

export default function DropdownSelect({ initialItems = [], placeholder = 'Select an item', onSelect }) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [items, setItems] = useState(initialItems);
  const [selectedValue, setSelectedValue] = useState(null);

  useEffect(() => {
    if (!Array.isArray(initialItems)) {
      setItems([]);
      return;
    }

    setItems(initialItems);
  }, [initialItems]);

  const filteredItems = useMemo(() => {
    const normalized = search?.trim().toLowerCase();

    if (!Array.isArray(items)) {
      return [];
    }

    if (!normalized) {
      return items;
    }

    return items.filter((item) => {
      if (!item?.name) {
        return false;
      }
      return item?.name.toLowerCase().includes(normalized);
    });
  }, [items, search]);

  const openDropdown = () => {
    setIsOpen(true);
  };

  const handleSelect = (item) => {
    setSelectedValue(item);
    setIsOpen(false);
    setSearch(item?.name);
    if (onSelect) {
      onSelect(item?.name);
    }
  };

  const handleDelete = (itemToDelete) => {
    setItems((previousItems) => previousItems.filter((item) => item !== itemToDelete));

    if (selectedValue === itemToDelete) {
      setSelectedValue(null);
      if (onSelect) {
        onSelect(null);
      }
    }
  };

  const handleChangeText = (text) => {
    setSearch(text);
    onSelect(text);
  };

  return (
    <View style={[
        styles.dropdownSelect.container, 
        // Temporarily set a fixed height when open to ensure the ScrollView is scrollable.
        isOpen && { height: 220, marginBottom: -170 }
    ]}>
        <View style={styles.form.inputRow}>
            <TextInput
                style={styles.form.input}
                placeholder={placeholder}
                placeholderTextColor={Colors.placeholder}
                value={search}
                onChangeText={(text)=> {handleChangeText(text);}}
            onFocus={openDropdown}
            onBlur={() => setIsOpen(false)}
            />
        </View>

        {isOpen && (
            <View style={styles.dropdownSelect.dropdown}>
                <ScrollView style={styles.dropdownSelect.list} keyboardShouldPersistTaps="handled" nestedScrollEnabled>
                    {filteredItems.length === 0 ? (
                        <Text style={styles.dropdownSelect.emptyText}>No matches found</Text>
                    ) : (
                        filteredItems.map((item) => (
                            <View key={item.name} style={styles.dropdownSelect.itemRow}>
                                <TouchableOpacity style={styles.dropdownSelect.itemButton} onPress={() => handleSelect(item)}>
                                    <View style={[styles.dropdownSelect.tagColor, { backgroundColor: item.color }]} />
                                    <Text style={styles.dropdownSelect.itemText}>{item.name}</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={styles.dropdownSelect.deleteButton} onPress={() => handleDelete(item)}>
                                    <Text style={styles.dropdownSelect.deleteText}>X</Text>
                                </TouchableOpacity>
                            </View>
                        ))
                    )}
                </ScrollView>
            </View>
        )}
    </View>
  );
}
