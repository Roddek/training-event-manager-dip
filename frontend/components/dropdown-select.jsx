import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Colors } from '@/constants/theme';

const dropdownSelectStyles = StyleSheet.create({
  container: {
    width: '100%',
    marginTop: 10,
    marginBottom: 10,
    position: 'relative',
    zIndex: 50,
    elevation: 50,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    width: '100%',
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
  dropdown: {
    position: 'absolute',
    top: 40,
    left: 0,
    right: 0,
    backgroundColor: Colors.white,
    borderRadius: 8,
    overflow: 'hidden',
    zIndex: 20,
    elevation: 10,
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
    setSearch(item?.name ?? '');
    if (onSelect) {
      onSelect(item);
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
      dropdownSelectStyles.container,
        // Temporarily set a fixed height when open to ensure the ScrollView is scrollable.
        isOpen && { height: 220, marginBottom: -170 }
    ]}>
      <View style={dropdownSelectStyles.inputRow}>
            <TextInput
          style={dropdownSelectStyles.input}
                placeholder={placeholder}
                placeholderTextColor={Colors.placeholder}
                value={search}
                onChangeText={(text)=> {handleChangeText(text);}}
            onFocus={openDropdown}
            onBlur={() => setIsOpen(false)}
            />
        </View>

        {isOpen && (
          <View style={dropdownSelectStyles.dropdown}>
            <ScrollView style={dropdownSelectStyles.list} keyboardShouldPersistTaps="handled" nestedScrollEnabled>
                    {filteredItems.length === 0 ? (
                <Text style={dropdownSelectStyles.emptyText}>No matches found</Text>
                    ) : (
                        filteredItems.map((item) => (
                  <View key={item.name} style={dropdownSelectStyles.itemRow}>
                    <TouchableOpacity style={dropdownSelectStyles.itemButton} onPress={() => handleSelect(item)}>
                      <View style={[dropdownSelectStyles.tagColor, { backgroundColor: item.color }]} />
                      <Text style={dropdownSelectStyles.itemText}>{item.name}</Text>
                                </TouchableOpacity>
                    <TouchableOpacity style={dropdownSelectStyles.deleteButton} onPress={() => handleDelete(item)}>
                      <Text style={dropdownSelectStyles.deleteText}>X</Text>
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
