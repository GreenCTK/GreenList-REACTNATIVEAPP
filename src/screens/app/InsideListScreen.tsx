import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, TextInput, SafeAreaView, Modal, ScrollView, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft, Plus, MoreVertical, Trash2, Star, X, Check, Users } from 'lucide-react-native';
import { useLists } from '../../context/ListsContext';
import { ListsStackParamList } from '../../navigation/AppNavigator';
import { useAuth } from '../../context/AuthContext';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../../config/firebase';

type Props = NativeStackScreenProps<ListsStackParamList, 'InsideList'>;

interface FriendProfile {
  uid: string;
  displayName: string;
  username: string;
  avatarColor: string;
}

function goBackToListsIndex(navigation: Props['navigation']) {
  if (navigation.canGoBack()) {
    navigation.goBack();
  } else {
    navigation.reset({ index: 0, routes: [{ name: 'Lists' }] });
  }
}

export default function InsideListScreen({ navigation, route }: Props) {
  const { listId } = route.params;
  const { user } = useAuth();
  const { lists, addItem, deleteItem, toggleItem, deleteList, shareList, toggleFavorite } = useLists();
  const list = lists.find((l) => l.id === listId);
  const [newItem, setNewItem] = useState('');
  const [showShareModal, setShowShareModal] = useState(false);
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);
  const [selectedFriends, setSelectedFriends] = useState<string[]>([]);
  const [friendProfiles, setFriendProfiles] = useState<FriendProfile[]>([]);
  const [friendIds, setFriendIds] = useState<string[]>([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    if (!user) return;
    const unsubscribe = onSnapshot(collection(db, 'users'), (snapshot) => {
      const profiles: FriendProfile[] = [];
      let currentFriendIds: string[] = [];
      snapshot.docs.forEach((docSnap) => {
        const data = docSnap.data();
        if (data.uid === user.uid) {
          currentFriendIds = Array.isArray(data.friendIds) ? data.friendIds : [];
          return;
        }
        profiles.push({
          uid: data.uid,
          displayName: data.displayName ?? 'Unknown User',
          username: data.username ?? `@${(data.email ?? '').split('@')[0] ?? 'user'}`,
          avatarColor: data.avatarColor ?? '#D1D5DB',
        });
      });
      setFriendIds(currentFriendIds);
      setFriendProfiles(profiles);
    });
    return unsubscribe;
  }, [user]);

  const friends = useMemo(
    () => friendProfiles.filter((profile) => friendIds.includes(profile.uid)),
    [friendProfiles, friendIds],
  );

  if (!list) {
    return (
      <SafeAreaView style={[styles.container, styles.centered]}>
        <Text style={styles.notFoundTitle}>List not found</Text>
        <TouchableOpacity onPress={() => goBackToListsIndex(navigation)}>
          <Text style={styles.notFoundLink}>Back to Lists</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const isOwner = !!user && list.ownerId === user.uid;

  const progress = list.items.filter((i) => i.completed).length;
  const total = list.items.length;
  const progressPct = total > 0 ? (progress / total) * 100 : 0;

  const handleAddItem = () => { if (newItem.trim()) { addItem(listId, newItem.trim()); setNewItem(''); } };
  const handleOpenDeleteConfirm = () => {
    setDeleteError('');
    setShowOptionsMenu(false);
    setShowDeleteConfirm(true);
  };
  const handleConfirmDeleteList = async () => {
    try {
      setDeleteLoading(true);
      setDeleteError('');
      await deleteList(listId);
      setShowDeleteConfirm(false);
      goBackToListsIndex(navigation);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Could not delete this list.';
      setDeleteError(message);
    } finally {
      setDeleteLoading(false);
    }
  };
  const handleShare = () => {
    shareList(listId, selectedFriends);
    setShowShareModal(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerBar}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => goBackToListsIndex(navigation)} style={styles.backBtn}><ArrowLeft color="#1F2937" size={24} /></TouchableOpacity>
          <View style={styles.headerTitleRow}>
            <View style={[styles.smallDot, { backgroundColor: list.color }]} />
            <Text style={styles.headerTitle} numberOfLines={1}>{list.title}</Text>
          </View>
          {isOwner ? (
            <TouchableOpacity onPress={() => setShowOptionsMenu(true)} style={{ padding: 8 }}>
              <MoreVertical color="#4B5563" size={24} />
            </TouchableOpacity>
          ) : (
            <View style={{ width: 40 }} />
          )}
        </View>
        {total > 0 && (
          <>
            <View style={styles.progressRow}>
              <Text style={styles.progressText}>{progress} of {total} completed</Text>
              <Text style={styles.progressPct}>{Math.round(progressPct)}%</Text>
            </View>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${progressPct}%` }]} />
            </View>
          </>
        )}
      </View>

      <FlatList
        data={list.items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 24 }}
        style={{ flex: 1 }}
        ListFooterComponent={
          <View style={styles.addItemCard}>
            <View style={styles.addItemRow}>
              <Plus color="#2D5016" size={20} />
              <TextInput value={newItem} onChangeText={setNewItem} placeholder="Add item" placeholderTextColor="#9CA3AF" style={styles.addItemInput} onSubmitEditing={handleAddItem} returnKeyType="done" />
              {newItem.length > 0 && (
                <TouchableOpacity onPress={handleAddItem} style={styles.addItemBtn}>
                  <Text style={styles.addItemBtnText}>Add</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        }
        renderItem={({ item, index }) => (
          <View style={[styles.itemRow, index !== 0 && styles.itemBorder, index === 0 && styles.firstItem]}>
            <TouchableOpacity onPress={() => toggleItem(listId, item.id)} style={[styles.checkbox, item.completed && styles.checkboxChecked]}>
              {item.completed && <Check color="white" size={14} strokeWidth={3} />}
            </TouchableOpacity>
            <Text style={[styles.itemText, item.completed && styles.itemTextCompleted]}>{item.text}</Text>
            <TouchableOpacity onPress={() => deleteItem(listId, item.id)} style={{ padding: 8 }}>
              <Trash2 color="#EF4444" size={16} />
            </TouchableOpacity>
          </View>
        )}
      />

      {isOwner ? (
        <View style={styles.shareSection}>
          <TouchableOpacity
            onPress={() => {
              setSelectedFriends(list.sharedWith ?? []);
              setShowShareModal(true);
            }}
            style={styles.shareBtn}
          >
            <Users color="white" size={20} />
            <Text style={styles.shareBtnText}>Share List</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.shareSection}>
          <Text style={styles.collaboratorHint}>Shared with you — edits sync for everyone in real time.</Text>
        </View>
      )}

      <Modal visible={showOptionsMenu} transparent animationType="fade" onRequestClose={() => setShowOptionsMenu(false)}>
        <View style={styles.optionsOverlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setShowOptionsMenu(false)} />
          <View style={styles.optionsMenu} pointerEvents="box-none">
            <TouchableOpacity onPress={() => { toggleFavorite(listId); setShowOptionsMenu(false); }} style={styles.optionItem}>
              <Star color={list.isFavorite ? '#EAB308' : '#4B5563'} fill={list.isFavorite ? '#EAB308' : 'none'} size={20} />
              <Text style={styles.optionText}>{list.isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleOpenDeleteConfirm} style={styles.optionItem}>
              <Trash2 color="#DC2626" size={20} />
              <Text style={styles.optionTextRed}>Delete List</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={showDeleteConfirm} transparent animationType="fade" onRequestClose={() => !deleteLoading && setShowDeleteConfirm(false)}>
        <View style={styles.deleteConfirmOverlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => !deleteLoading && setShowDeleteConfirm(false)} />
          <View style={styles.deleteConfirmCard}>
            <Text style={styles.deleteConfirmTitle}>Delete list?</Text>
            <Text style={styles.deleteConfirmBody}>
              This will permanently delete &quot;{list.title}&quot;. This cannot be undone.
            </Text>
            {!!deleteError && <Text style={styles.deleteErrorText}>{deleteError}</Text>}
            <View style={styles.deleteConfirmActions}>
              <TouchableOpacity
                disabled={deleteLoading}
                onPress={() => setShowDeleteConfirm(false)}
                style={styles.deleteCancelBtn}
              >
                <Text style={styles.deleteCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                disabled={deleteLoading}
                onPress={handleConfirmDeleteList}
                style={styles.deleteConfirmBtn}
              >
                {deleteLoading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text style={styles.deleteConfirmBtnText}>Delete</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showShareModal} transparent animationType="slide" onRequestClose={() => setShowShareModal(false)}>
        <View style={styles.shareOverlay}>
          <View style={styles.shareModal}>
            <View style={styles.shareHeader}>
              <Text style={styles.shareTitle}>Share List</Text>
              <TouchableOpacity onPress={() => setShowShareModal(false)}><X color="#4B5563" size={24} /></TouchableOpacity>
            </View>
            <ScrollView style={{ flex: 1, padding: 24 }}>
              {friends.map((friend) => {
                const selected = selectedFriends.includes(friend.uid);
                return (
                  <TouchableOpacity key={friend.uid} onPress={() => setSelectedFriends((prev) => selected ? prev.filter((id) => id !== friend.uid) : [...prev, friend.uid])} style={[styles.friendRow, selected && styles.friendRowSelected]}>
                    <View style={[styles.friendAvatar, { backgroundColor: friend.avatarColor }]}><Text style={styles.friendInitial}>{friend.displayName.trim()[0]?.toUpperCase() ?? '?'}</Text></View>
                    <View style={{ flex: 1 }}><Text style={styles.friendName}>{friend.displayName}</Text><Text style={styles.friendUsername}>{friend.username}</Text></View>
                    {selected && <View style={styles.checkCircle}><Check color="white" size={14} /></View>}
                  </TouchableOpacity>
                );
              })}
              {friends.length === 0 && (
                <Text style={styles.friendUsername}>No friends yet. Add friends from the Friends tab first.</Text>
              )}
            </ScrollView>
            <View style={styles.shareFooter}>
              <TouchableOpacity onPress={handleShare} style={styles.shareConfirmBtn}>
                <Text style={styles.shareConfirmText}>
                  {selectedFriends.length === 0
                    ? 'Remove all shares'
                    : `Share with ${selectedFriends.length} ${selectedFriends.length === 1 ? 'friend' : 'friends'}`}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F0' },
  centered: { alignItems: 'center', justifyContent: 'center' },
  notFoundTitle: { fontSize: 20, fontWeight: 'bold', color: '#111827', marginBottom: 8 },
  notFoundLink: { color: '#2D5016', fontWeight: '500' },
  headerBar: { backgroundColor: 'white', paddingHorizontal: 24, paddingVertical: 24, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 16 },
  backBtn: { padding: 8, marginLeft: -8 },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  smallDot: { width: 12, height: 12, borderRadius: 6 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#111827', flex: 1 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressText: { fontSize: 14, color: '#4B5563' },
  progressPct: { fontSize: 14, fontWeight: '500', color: '#2D5016' },
  progressBarBg: { height: 8, backgroundColor: '#E5E7EB', borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: '#2D5016', borderRadius: 4 },
  addItemCard: { backgroundColor: 'white', borderRadius: 16, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 2, elevation: 1, marginTop: 16 },
  addItemRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
  addItemInput: { flex: 1, fontSize: 16, color: '#1F2937' },
  addItemBtn: { paddingHorizontal: 16, paddingVertical: 8, backgroundColor: '#2D5016', borderRadius: 8 },
  addItemBtnText: { color: 'white', fontSize: 14, fontWeight: '500' },
  itemRow: { backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 16 },
  itemBorder: { borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  firstItem: { borderTopLeftRadius: 16, borderTopRightRadius: 16 },
  checkbox: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: '#D1D5DB', backgroundColor: 'white', alignItems: 'center', justifyContent: 'center' },
  checkboxChecked: { backgroundColor: '#2D5016', borderColor: '#2D5016' },
  itemText: { flex: 1, fontSize: 16, color: '#1F2937' },
  itemTextCompleted: { color: '#9CA3AF', textDecorationLine: 'line-through' },
  shareSection: { paddingHorizontal: 24, paddingBottom: 24 },
  shareBtn: { width: '100%', backgroundColor: '#2D5016', paddingVertical: 12, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  shareBtnText: { color: 'white', fontWeight: '500' },
  collaboratorHint: { textAlign: 'center', color: '#4B5563', fontSize: 14, lineHeight: 20 },
  optionsOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  optionsMenu: { position: 'absolute', right: 24, top: 128, backgroundColor: 'white', borderRadius: 16, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 12, elevation: 8, paddingVertical: 8, width: 208, zIndex: 2 },
  deleteConfirmOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', paddingHorizontal: 24 },
  deleteConfirmCard: { backgroundColor: 'white', borderRadius: 16, padding: 24, zIndex: 1 },
  deleteConfirmTitle: { fontSize: 20, fontWeight: 'bold', color: '#111827', marginBottom: 8 },
  deleteConfirmBody: { fontSize: 15, color: '#4B5563', lineHeight: 22 },
  deleteErrorText: { color: '#B91C1C', marginTop: 12, fontSize: 14 },
  deleteConfirmActions: { flexDirection: 'row', gap: 12, marginTop: 20 },
  deleteCancelBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: '#F3F4F6', alignItems: 'center' },
  deleteCancelText: { fontWeight: '600', color: '#374151' },
  deleteConfirmBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: '#DC2626', alignItems: 'center' },
  deleteConfirmBtnText: { fontWeight: '600', color: 'white' },
  optionItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  optionText: { color: '#111827' },
  optionTextRed: { color: '#DC2626' },
  shareOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  shareModal: { backgroundColor: 'white', borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '80%', flex: 1 },
  shareHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 24, borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  shareTitle: { fontSize: 20, fontWeight: 'bold', color: '#111827' },
  friendRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 16, marginBottom: 12, borderWidth: 2, borderColor: 'transparent', backgroundColor: '#F9FAFB' },
  friendRowSelected: { backgroundColor: 'rgba(45,80,22,0.1)', borderColor: '#2D5016' },
  friendAvatar: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  friendInitial: { fontSize: 18, fontWeight: '600', color: '#1F2937' },
  friendName: { fontWeight: '600', color: '#111827' },
  friendUsername: { fontSize: 14, color: '#4B5563' },
  checkCircle: { width: 24, height: 24, backgroundColor: '#2D5016', borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  shareFooter: { padding: 24, borderTopWidth: 1, borderTopColor: '#E5E7EB' },
  shareConfirmBtn: { width: '100%', paddingVertical: 16, borderRadius: 16, alignItems: 'center', backgroundColor: '#2D5016' },
  shareConfirmBtnDisabled: { backgroundColor: '#E5E7EB' },
  shareConfirmText: { fontWeight: '600', color: 'white' },
});
