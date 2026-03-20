import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal, ScrollView, ActivityIndicator, StyleSheet } from 'react-native';
import { X } from 'lucide-react-native';
import { useLists } from '../context/ListsContext';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  /** Called after a list is created so the parent can navigate (e.g. open the new list). */
  onListCreated?: (listId: string) => void;
}

const COLORS = [
  { value: '#2D5016', name: 'Forest Green' }, { value: '#D97706', name: 'Amber' },
  { value: '#2563EB', name: 'Blue' }, { value: '#DB2777', name: 'Pink' },
  { value: '#7C3AED', name: 'Purple' }, { value: '#DC2626', name: 'Red' },
  { value: '#059669', name: 'Emerald' }, { value: '#EA580C', name: 'Orange' },
];
const CATEGORIES = ['Groceries', 'Recipes', 'Events', 'Travel', 'Home', 'Work', 'Personal', 'Other'];

export default function CreateListModal({ isOpen, onClose, onListCreated }: Props) {
  const { createList } = useLists();
  const [title, setTitle] = useState('');
  const [selectedColor, setSelectedColor] = useState('#2D5016');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleCreate = async () => {
    setErrorMessage('');
    if (!title.trim()) {
      setErrorMessage('Please enter a list title.');
      return;
    }
    try {
      setLoading(true);
      const listId = await createList(title.trim(), selectedColor, selectedCategory || undefined);
      setTitle('');
      setSelectedColor('#2D5016');
      setSelectedCategory('');
      onListCreated?.(listId);
      onClose();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create list.';
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  };
  const handleClose = () => {
    setTitle('');
    setSelectedColor('#2D5016');
    setSelectedCategory('');
    setErrorMessage('');
    onClose();
  };

  return (
    <Modal visible={isOpen} transparent animationType="slide" onRequestClose={handleClose}>
      <View style={s.overlay}>
        <View style={s.modal}>
          <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
            <View style={s.header}>
              <Text style={s.headerTitle}>Create New List</Text>
              <TouchableOpacity onPress={handleClose} style={s.closeBtn}><X color="#4B5563" size={24} /></TouchableOpacity>
            </View>
            <View style={s.section}>
              <Text style={s.label}>List Title</Text>
              <TextInput value={title} onChangeText={setTitle} placeholder="e.g., Weekly Groceries" placeholderTextColor="#9CA3AF" autoFocus style={s.input} />
            </View>
            <View style={s.section}>
              <Text style={s.label}>Category (Optional)</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity key={cat} onPress={() => setSelectedCategory(selectedCategory === cat ? '' : cat)} style={[s.catPill, selectedCategory === cat ? s.catPillActive : s.catPillInactive]}>
                    <Text style={[s.catPillText, selectedCategory === cat ? s.catPillTextActive : s.catPillTextInactive]}>{cat}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
            <View style={s.section}>
              <Text style={[s.label, { marginBottom: 12 }]}>List Color</Text>
              <View style={s.colorsGrid}>
                {COLORS.map((color) => (
                  <TouchableOpacity key={color.value} onPress={() => setSelectedColor(color.value)} style={[s.colorSwatch, { backgroundColor: color.value, borderWidth: selectedColor === color.value ? 3 : 0, borderColor: '#9CA3AF', transform: [{ scale: selectedColor === color.value ? 1.1 : 1 }] }]} accessibilityLabel={color.name} />
                ))}
              </View>
            </View>
            <View style={s.actions}>
              {!!errorMessage && <Text style={s.errorText}>{errorMessage}</Text>}
              <View style={s.actionsRow}>
                <TouchableOpacity onPress={handleClose} style={s.cancelBtn}><Text style={s.cancelText}>Cancel</Text></TouchableOpacity>
                <TouchableOpacity onPress={handleCreate} disabled={!title.trim() || loading} style={[s.createBtn, (!title.trim() || loading) && s.createBtnDisabled]}>
                  {loading ? <ActivityIndicator color="white" size="small" /> : <Text style={s.createText}>Create List</Text>}
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modal: { backgroundColor: 'white', borderTopLeftRadius: 24, borderTopRightRadius: 24, width: '100%' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#111827' },
  closeBtn: { padding: 8, backgroundColor: '#F3F4F6', borderRadius: 9999 },
  section: { marginBottom: 24 },
  label: { fontSize: 14, fontWeight: '500', color: '#374151', marginBottom: 8 },
  input: { width: '100%', backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12, color: '#111827', fontSize: 16 },
  catPill: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 9999 },
  catPillActive: { backgroundColor: '#2D5016', borderWidth: 1, borderColor: '#2D5016' },
  catPillInactive: { backgroundColor: 'white', borderWidth: 1, borderColor: '#D1D5DB' },
  catPillText: { fontSize: 14, fontWeight: '500' },
  catPillTextActive: { color: 'white' },
  catPillTextInactive: { color: '#374151' },
  colorsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  colorSwatch: { height: 48, borderRadius: 12, width: '22%' },
  actions: { gap: 12 },
  errorText: { color: '#B91C1C', fontSize: 14 },
  actionsRow: { flexDirection: 'row', gap: 12 },
  cancelBtn: { flex: 1, backgroundColor: '#F3F4F6', paddingVertical: 12, borderRadius: 16, alignItems: 'center' },
  cancelText: { color: '#111827', fontWeight: '500' },
  createBtn: { flex: 1, paddingVertical: 12, borderRadius: 16, alignItems: 'center', backgroundColor: '#2D5016' },
  createBtnDisabled: { backgroundColor: 'rgba(45,80,22,0.5)' },
  createText: { color: 'white', fontWeight: '500' },
});
