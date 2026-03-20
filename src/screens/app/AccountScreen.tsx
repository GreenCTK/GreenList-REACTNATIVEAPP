import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, SafeAreaView, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ChevronRight, User, Bell, Shield, Settings, HelpCircle, LogOut, Leaf } from 'lucide-react-native';
import { useAuth } from '../../context/AuthContext';
import { useLists } from '../../context/ListsContext';
import { AccountStackParamList } from '../../navigation/AppNavigator';
import { db } from '../../config/firebase';
import { doc, onSnapshot } from 'firebase/firestore';

type AccountNavProp = NativeStackNavigationProp<AccountStackParamList>;

export default function AccountScreen() {
  const navigation = useNavigation<AccountNavProp>();
  const { logout, user } = useAuth();
  const { lists } = useLists();
  const [friendCount, setFriendCount] = useState(0);

  const displayName = user?.displayName ?? 'User';
  const initials = displayName.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase();
  const sharedCount = useMemo(
    () => lists.filter((list) => (list.sharedWith?.length ?? 0) > 0).length,
    [lists],
  );

  useEffect(() => {
    if (!user) {
      setFriendCount(0);
      return;
    }
    const unsubscribe = onSnapshot(doc(db, 'users', user.uid), (snapshot) => {
      const data = snapshot.data();
      const ids = Array.isArray(data?.friendIds) ? data?.friendIds : [];
      setFriendCount(ids.length);
    });
    return unsubscribe;
  }, [user]);

  const MENU = [
    { icon: User, label: 'Edit Profile', screen: 'EditProfile' as const },
    { icon: Bell, label: 'Notifications', screen: 'Notifications' as const },
    { icon: Shield, label: 'Privacy & Security', screen: 'Privacy' as const },
    { icon: Settings, label: 'App Settings', screen: 'Settings' as const },
    { icon: HelpCircle, label: 'Help & Support', screen: 'Help' as const },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.displayName}>{displayName}</Text>
          <Text style={styles.username}>@{user?.email?.split('@')[0]}</Text>
        </View>

        <View style={styles.statsWrapper}>
          <View style={styles.statsCard}>
            <View style={styles.statsRow}>
              {[
                { value: String(lists.length), label: 'Lists' },
                { value: String(friendCount), label: 'Friends' },
                { value: String(sharedCount), label: 'Shared' },
              ].map(({ value, label }, index) => (
                <View key={label} style={[styles.statItem, index > 0 && styles.statItemBorder]}>
                  <Text style={[styles.statValue, label === 'Friends' && { color: '#D97706' }]}>{value}</Text>
                  <Text style={styles.statLabel}>{label}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.menuSection}>
          {MENU.map(({ icon: Icon, label, screen }) => (
            <TouchableOpacity key={screen} onPress={() => navigation.navigate(screen)} style={styles.menuItem}>
              <View style={styles.menuIcon}>
                <Icon color="#2D5016" size={20} />
              </View>
              <Text style={styles.menuLabel}>{label}</Text>
              <ChevronRight color="#9CA3AF" size={20} />
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.logoutSection}>
          <TouchableOpacity onPress={logout} style={styles.logoutButton}>
            <View style={styles.logoutIcon}>
              <LogOut color="#DC2626" size={20} />
            </View>
            <Text style={styles.logoutText}>Log Out</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <View style={styles.footerLogo}>
            <Leaf color="white" size={24} />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F0' },
  header: { backgroundColor: '#2D5016', paddingHorizontal: 24, paddingTop: 48, paddingBottom: 96, alignItems: 'center' },
  avatarCircle: { width: 80, height: 80, backgroundColor: '#5A8738', borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  avatarText: { fontSize: 24, fontWeight: 'bold', color: 'white' },
  displayName: { fontSize: 20, fontWeight: 'bold', color: 'white' },
  username: { color: 'rgba(255,255,255,0.8)', fontSize: 14 },
  statsWrapper: { paddingHorizontal: 24, marginTop: -48, marginBottom: 24 },
  statsCard: { backgroundColor: 'white', borderRadius: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4, padding: 20 },
  statsRow: { flexDirection: 'row' },
  statItem: { flex: 1, alignItems: 'center' },
  statItemBorder: { borderLeftWidth: 1, borderLeftColor: '#E5E7EB' },
  statValue: { fontSize: 24, fontWeight: 'bold', color: '#111827' },
  statLabel: { fontSize: 12, color: '#4B5563', marginTop: 4 },
  menuSection: { paddingHorizontal: 24, gap: 8 },
  menuItem: { backgroundColor: 'white', borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 16 },
  menuIcon: { width: 40, height: 40, backgroundColor: '#F3F4F6', borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  menuLabel: { flex: 1, fontWeight: '500', color: '#111827' },
  logoutSection: { paddingHorizontal: 24, marginTop: 8, marginBottom: 24 },
  logoutButton: { backgroundColor: '#FEF2F2', borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 16 },
  logoutIcon: { width: 40, height: 40, backgroundColor: '#FEE2E2', borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  logoutText: { flex: 1, fontWeight: '500', color: '#DC2626' },
  footer: { alignItems: 'center', paddingBottom: 32 },
  footerLogo: { width: 48, height: 48, backgroundColor: '#2D5016', borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
