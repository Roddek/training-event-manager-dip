import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginTop: 10,
    marginBottom: 10,
  },
  selector: {
    minHeight: 40,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 0,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
  },
  dropdown: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    backgroundColor: '#ffffff',
    overflow: 'hidden',
  },
  searchInput: {
    height: 40,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    paddingHorizontal: 12,
    color: '#0f172a',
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
    const normalized = search.trim().toLowerCase();
    if (!items) {
      return [];
    }

    if (!normalized) {
      return items.slice(0, 3);
    }

    return items.filter((item) => item.toLowerCase().includes(normalized));
  }, [items, search]);

  const openDropdown = () => {
    setIsOpen(true);
  };

  const handleSelect = (item) => {
    setSelectedValue(item);
    setIsOpen(false);
    setSearch(item);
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
    <View style={styles.container}>
      <View style={styles.selector}>
        <TextInput
          style={styles.searchInput}
          placeholder={placeholder}
          placeholderTextColor="#94a3b8"
          value={search}
          onChangeText={(text)=> {handleChangeText(text);}}
          onFocus={openDropdown}
        />
      </View>

      {isOpen && (
        <View style={styles.dropdown}>
          <ScrollView style={styles.list} keyboardShouldPersistTaps="handled" nestedScrollEnabled>
            {filteredItems.length === 0 ? (
              <Text style={styles.emptyText}>No matches found</Text>
            ) : (
              filteredItems.map((item) => (
                <View key={item} style={styles.itemRow}>
                  <TouchableOpacity style={styles.itemButton} onPress={() => handleSelect(item)}>
                    <Text style={styles.itemText}>{item}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.deleteButton} onPress={() => handleDelete(item)}>
                    <Text style={styles.deleteText}>X</Text>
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
