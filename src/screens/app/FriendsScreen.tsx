import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, FlatList, Modal, SafeAreaView, StyleSheet } from 'react-native';
import { Search, UserPlus, X, UserMinus } from 'lucide-react-native';
import { arrayRemove, arrayUnion, collection, doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';

interface UserProfile {
  uid: string;
  displayName: string;
  username: string;
  avatarColor: string;
  friendRequests: string[];
}

export default function FriendsScreen() {
  const { user } = useAuth();
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [friendIds, setFriendIds] = useState<string[]>([]);
  const [incomingRequestIds, setIncomingRequestIds] = useState<string[]>([]);
  const [sentRequestIds, setSentRequestIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newFriendQuery, setNewFriendQuery] = useState('');
  const [requestMessage, setRequestMessage] = useState('');
  const [requestError, setRequestError] = useState('');

  useEffect(() => {
    if (!user) return;
    const unsubscribe = onSnapshot(collection(db, 'users'), (snapshot) => {
      const profiles: UserProfile[] = [];
      let currentFriendIds: string[] = [];
      let currentIncomingRequestIds: string[] = [];
      snapshot.docs.forEach((docSnap) => {
        const data = docSnap.data();
        if (data.uid === user.uid) {
          currentFriendIds = Array.isArray(data.friendIds) ? data.friendIds : [];
          currentIncomingRequestIds = Array.isArray(data.friendRequests) ? data.friendRequests : [];
          return;
        }
        profiles.push({
          uid: data.uid,
          displayName: data.displayName ?? 'Unknown User',
          username: data.username ?? `@${(data.email ?? '').split('@')[0] ?? 'user'}`,
          avatarColor: data.avatarColor ?? '#D1D5DB',
          friendRequests: Array.isArray(data.friendRequests) ? data.friendRequests : [],
        });
      });
      setAllUsers(profiles);
      setFriendIds(currentFriendIds);
      setIncomingRequestIds(currentIncomingRequestIds);
      setSentRequestIds(
        profiles
          .filter((profile) => profile.friendRequests.includes(user.uid))
          .map((profile) => profile.uid),
      );
    });
    return unsubscribe;
  }, [user]);

  const friends = useMemo(
    () => allUsers.filter((u) => friendIds.includes(u.uid)),
    [allUsers, friendIds],
  );

  const filtered = friends.filter((f) =>
    f.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    f.username.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const suggestions = allUsers.filter(
    (u) => {
      const query = newFriendQuery.trim().toLowerCase().replace(/^@/, '');
      const username = u.username.toLowerCase().replace(/^@/, '');
      return (
      !friendIds.includes(u.uid) &&
      !incomingRequestIds.includes(u.uid) &&
      (query.length === 0 ||
        u.displayName.toLowerCase().includes(query) ||
        username.includes(query))
      );
    },
  );

  const incomingRequests = allUsers.filter((u) => incomingRequestIds.includes(u.uid));

  const addFriend = async (friendUid: string) => {
    if (!user) return;
    try {
      setRequestError('');
      setRequestMessage('');
      await updateDoc(doc(db, 'users', friendUid), { friendRequests: arrayUnion(user.uid) });
      setRequestMessage('Friend request sent.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to send friend request.';
      setRequestError(message);
    }
  };

  const acceptFriendRequest = async (requesterUid: string) => {
    if (!user) return;
    await updateDoc(doc(db, 'users', user.uid), {
      friendRequests: arrayRemove(requesterUid),
      friendIds: arrayUnion(requesterUid),
    });
    await updateDoc(doc(db, 'users', requesterUid), {
      friendIds: arrayUnion(user.uid),
    });
  };

  const declineFriendRequest = async (requesterUid: string) => {
    if (!user) return;
    await updateDoc(doc(db, 'users', user.uid), {
      friendRequests: arrayRemove(requesterUid),
    });
  };

  const removeFriend = async (friendUid: string) => {
    if (!user) return;
    await updateDoc(doc(db, 'users', user.uid), { friendIds: arrayRemove(friendUid) });
    await updateDoc(doc(db, 'users', friendUid), { friendIds: arrayRemove(user.uid) });
  };

  const initialFor = (name: string) => (name.trim()[0] ?? '?').toUpperCase();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerSection}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Friends</Text>
          <TouchableOpacity onPress={() => setShowAddModal(true)} style={styles.addButton}>
            <UserPlus color="white" size={18} />
            <Text style={styles.addButtonText}>Add Friend</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.searchBar}>
          <Search color="#9CA3AF" size={20} />
          <TextInput value={searchQuery} onChangeText={setSearchQuery} placeholder="Search friends..." placeholderTextColor="#6B7280" style={styles.searchInput} />
        </View>

        <Text style={styles.countText}>{friends.length} Friends</Text>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.uid}
        contentContainerStyle={{ paddingHorizontal: 24, gap: 12, paddingBottom: 100 }}
        ListHeaderComponent={
          incomingRequests.length > 0 ? (
            <View style={styles.requestsSection}>
              <Text style={styles.requestsTitle}>Friend Requests</Text>
              {incomingRequests.map((item) => (
                <View key={item.uid} style={styles.friendCard}>
                  <View style={[styles.avatar, { backgroundColor: item.avatarColor }]}>
                    <Text style={styles.avatarText}>{initialFor(item.displayName)}</Text>
                  </View>
                  <View style={styles.friendInfo}>
                    <Text style={styles.friendName}>{item.displayName}</Text>
                    <Text style={styles.friendUsername}>{item.username}</Text>
                  </View>
                  <TouchableOpacity onPress={() => declineFriendRequest(item.uid)} style={styles.requestDeclineButton}>
                    <Text style={styles.requestDeclineText}>Decline</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => acceptFriendRequest(item.uid)} style={styles.requestAcceptButton}>
                    <Text style={styles.requestAcceptText}>Accept</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          ) : null
        }
        ListEmptyComponent={<Text style={styles.emptyText}>No friends found</Text>}
        renderItem={({ item }) => (
          <View style={styles.friendCard}>
            <View style={[styles.avatar, { backgroundColor: item.avatarColor }]}>
              <Text style={styles.avatarText}>{initialFor(item.displayName)}</Text>
            </View>
            <View style={styles.friendInfo}>
              <Text style={styles.friendName}>{item.displayName}</Text>
              <Text style={styles.friendUsername}>{item.username}</Text>
            </View>
            <TouchableOpacity onPress={() => removeFriend(item.uid)} style={{ padding: 8 }}>
              <UserMinus color="#EF4444" size={20} />
            </TouchableOpacity>
          </View>
        )}
      />

      <Modal visible={showAddModal} transparent animationType="slide" onRequestClose={() => setShowAddModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Friend</Text>
              <TouchableOpacity onPress={() => { setShowAddModal(false); setNewFriendQuery(''); setRequestError(''); setRequestMessage(''); }}>
                <X color="#4B5563" size={24} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalSearch}>
              <View style={styles.searchBar}>
                <Search color="#9CA3AF" size={20} />
                <TextInput value={newFriendQuery} onChangeText={setNewFriendQuery} placeholder="Search by name or username..." placeholderTextColor="#6B7280" style={styles.searchInput} autoFocus />
              </View>
              {!!requestMessage && <Text style={styles.requestSuccessText}>{requestMessage}</Text>}
              {!!requestError && <Text style={styles.requestErrorText}>{requestError}</Text>}
            </View>
            <FlatList
              data={suggestions}
              keyExtractor={(item) => item.uid}
              contentContainerStyle={{ padding: 24, gap: 12 }}
              ListHeaderComponent={<Text style={styles.suggestedTitle}>Suggested</Text>}
              ListEmptyComponent={<Text style={styles.emptyTextCenter}>{newFriendQuery ? 'No users found' : 'No suggestions available'}</Text>}
              renderItem={({ item }) => (
                <View style={styles.friendCard}>
                  <View style={[styles.avatar, { backgroundColor: item.avatarColor }]}>
                    <Text style={styles.avatarText}>{initialFor(item.displayName)}</Text>
                  </View>
                  <View style={styles.friendInfo}>
                    <Text style={styles.friendName}>{item.displayName}</Text>
                    <Text style={styles.friendUsername}>{item.username}</Text>
                  </View>
                  {sentRequestIds.includes(item.uid) ? (
                    <View style={styles.requestedBadge}>
                      <Text style={styles.requestedBadgeText}>Requested</Text>
                    </View>
                  ) : (
                    <TouchableOpacity onPress={() => addFriend(item.uid)} style={styles.addSmallButton}>
                      <Text style={styles.addSmallButtonText}>Request</Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white' },
  headerSection: { paddingHorizontal: 24, paddingVertical: 24 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
  title: { fontSize: 30, fontWeight: 'bold', color: '#111827' },
  addButton: { backgroundColor: '#2D5016', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 9999, flexDirection: 'row', alignItems: 'center', gap: 8 },
  addButtonText: { color: 'white', fontSize: 14, fontWeight: '500' },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F3F4F6', borderRadius: 9999, paddingHorizontal: 16, marginBottom: 16 },
  searchInput: { flex: 1, paddingVertical: 12, paddingLeft: 12, color: '#111827', fontSize: 16 },
  countText: { color: '#4B5563', marginBottom: 16 },
  requestsSection: { marginBottom: 20, gap: 12 },
  requestsTitle: { fontSize: 18, fontWeight: '700', color: '#111827' },
  emptyText: { textAlign: 'center', color: '#6B7280', paddingVertical: 48 },
  emptyTextCenter: { textAlign: 'center', color: '#6B7280', paddingVertical: 32 },
  friendCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#F9FAFB', borderRadius: 16, padding: 16 },
  avatar: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 18, fontWeight: '600', color: '#1F2937' },
  friendInfo: { flex: 1 },
  friendName: { fontWeight: '600', color: '#111827' },
  friendUsername: { fontSize: 14, color: '#4B5563' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: 'white', borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '80%' },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 24, borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#111827' },
  modalSearch: { padding: 24, borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  requestSuccessText: { color: '#166534', fontSize: 13, marginTop: -6 },
  requestErrorText: { color: '#B91C1C', fontSize: 13, marginTop: -6 },
  suggestedTitle: { fontWeight: '600', color: '#111827', marginBottom: 16 },
  requestDeclineButton: { backgroundColor: '#E5E7EB', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 9999 },
  requestDeclineText: { color: '#374151', fontSize: 12, fontWeight: '600' },
  requestAcceptButton: { backgroundColor: '#2D5016', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 9999 },
  requestAcceptText: { color: 'white', fontSize: 12, fontWeight: '600' },
  addSmallButton: { backgroundColor: '#2D5016', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 9999 },
  addSmallButtonText: { color: 'white', fontSize: 14, fontWeight: '500' },
  requestedBadge: { backgroundColor: '#E5E7EB', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 9999 },
  requestedBadgeText: { color: '#374151', fontSize: 13, fontWeight: '600' },
});
