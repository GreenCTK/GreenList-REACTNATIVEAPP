import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, SafeAreaView, ScrollView, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { User, Plus, Heart, Tag } from 'lucide-react-native';
import { useLists } from '../../context/ListsContext';
import { AppTabParamList, ListsStackParamList } from '../../navigation/AppNavigator';
import CreateListModal from '../../components/CreateListModal';

type ListsNavProp = NativeStackScreenProps<ListsStackParamList, 'Lists'>['navigation'];
type TabNavProp = BottomTabNavigationProp<AppTabParamList>;

const FILTERS = [
  { id: 'favorites', label: 'Favorites' },
  { id: 'lists', label: 'Lists' },
  { id: 'completed', label: 'Completed' },
  { id: 'shared', label: 'Shared' },
];

export default function ListsScreen() {
  const listsNav = useNavigation<ListsNavProp>();
  const tabNav = useNavigation<TabNavProp>();
  const { lists } = useLists();
  const [activeFilter, setActiveFilter] = useState('lists');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const displayLists = lists.filter((list) => {
    switch (activeFilter) {
      case 'favorites': return list.isFavorite;
      case 'completed': return list.items.length > 0 && list.items.every((i) => i.completed);
      case 'shared': return (list.sharedWith?.length ?? 0) > 0;
      default: return true;
    }
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Lists</Text>
        <TouchableOpacity onPress={() => tabNav.navigate('Account')} style={styles.avatarButton}>
          <User color="#374151" size={20} />
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={{ gap: 8, paddingHorizontal: 24 }}>
        {FILTERS.map((filter) => (
          <TouchableOpacity
            key={filter.id}
            onPress={() => setActiveFilter(filter.id)}
            style={[styles.filterPill, activeFilter === filter.id ? styles.filterPillActive : styles.filterPillInactive]}
          >
            <Text style={[styles.filterText, activeFilter === filter.id ? styles.filterTextActive : styles.filterTextInactive]}>
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.countText}>
        {displayLists.length} {displayLists.length === 1 ? 'list' : 'lists'}
      </Text>

      <FlatList
        data={displayLists}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 100, gap: 16 }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No lists found</Text>
            <TouchableOpacity onPress={() => setIsCreateModalOpen(true)}>
              <Text style={styles.emptyAction}>Create your first list</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item: list }) => {
          const completed = list.items.filter((i) => i.completed).length;
          const total = list.items.length;
          return (
            <TouchableOpacity
              onPress={() => listsNav.navigate('InsideList', { listId: list.id })}
              style={styles.listCard}
            >
              <View style={styles.listCardHeader}>
                <View style={styles.listCardTitle}>
                  <View style={styles.listCardTitleRow}>
                    <View style={[styles.colorDot, { backgroundColor: list.color }]} />
                    <Text style={styles.listName}>{list.title}</Text>
                  </View>
                  {list.category && (
                    <View style={styles.categoryRow}>
                      <Tag color="#4B5563" size={14} />
                      <Text style={styles.categoryText}>{list.category}</Text>
                    </View>
                  )}
                </View>
                {list.isFavorite && <Heart color="#EF4444" fill="#EF4444" size={22} />}
              </View>
              <View style={styles.listCardFooter}>
                <Text style={styles.itemCount}>{total} {total === 1 ? 'item' : 'items'}</Text>
                {total > 0 && (
                  <Text style={[styles.itemCount, completed === total && styles.completedText]}>
                    {completed}/{total} completed
                  </Text>
                )}
              </View>
              {(list.sharedWith?.length ?? 0) > 0 && (
                <Text style={styles.sharedText}>
                  Shared with {list.sharedWith!.length} {list.sharedWith!.length === 1 ? 'person' : 'people'}
                </Text>
              )}
            </TouchableOpacity>
          );
        }}
      />

      <TouchableOpacity onPress={() => setIsCreateModalOpen(true)} style={styles.fab}>
        <Plus color="white" size={24} />
      </TouchableOpacity>

      <CreateListModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onListCreated={(listId) => listsNav.navigate('InsideList', { listId })}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white' },
  header: { paddingHorizontal: 24, paddingVertical: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 30, fontWeight: 'bold', color: '#111827' },
  avatarButton: { width: 40, height: 40, backgroundColor: '#E5E7EB', borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  filterScroll: { marginBottom: 16, flexGrow: 0 },
  filterPill: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 9999, alignSelf: 'flex-start' },
  filterPillActive: { backgroundColor: '#2D5016' },
  filterPillInactive: { backgroundColor: 'white', borderWidth: 1, borderColor: '#D1D5DB' },
  filterText: { fontSize: 14, fontWeight: '500' },
  filterTextActive: { color: 'white' },
  filterTextInactive: { color: '#374151' },
  countText: { paddingHorizontal: 24, fontSize: 14, color: '#4B5563', marginBottom: 12 },
  emptyContainer: { alignItems: 'center', paddingVertical: 48 },
  emptyText: { color: '#6B7280', marginBottom: 16 },
  emptyAction: { color: '#2D5016', fontWeight: '500' },
  listCard: { backgroundColor: 'white', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 16, padding: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  listCardHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 },
  listCardTitle: { flex: 1, paddingRight: 8 },
  listCardTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  colorDot: { width: 16, height: 16, borderRadius: 8 },
  listName: { fontWeight: '600', color: '#111827', fontSize: 18 },
  categoryRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  categoryText: { fontSize: 14, color: '#4B5563' },
  listCardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  itemCount: { fontSize: 14, color: '#4B5563' },
  completedText: { color: '#16A34A', fontWeight: '500' },
  sharedText: { marginTop: 8, fontSize: 14, color: '#2D5016', fontWeight: '500' },
  fab: { position: 'absolute', bottom: 96, right: 24, width: 56, height: 56, backgroundColor: '#2D5016', borderRadius: 28, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 6, alignItems: 'center', justifyContent: 'center' },
});
