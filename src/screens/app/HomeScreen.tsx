import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, ScrollView, SafeAreaView, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { List, TrendingUp, Clock, Leaf } from 'lucide-react-native';
import { useLists } from '../../context/ListsContext';
import { useAuth } from '../../context/AuthContext';
import { AppTabParamList } from '../../navigation/AppNavigator';

type HomeNavProp = BottomTabNavigationProp<AppTabParamList>;

export default function HomeScreen() {
  const navigation = useNavigation<HomeNavProp>();
  const { lists } = useLists();
  const { user } = useAuth();

  const totalLists = lists.length;
  const totalItems = lists.reduce((sum, l) => sum + l.items.length, 0);
  const completedItems = lists.reduce((sum, l) => sum + l.items.filter((i) => i.completed).length, 0);

  const firstName = user?.displayName?.split(' ')[0] ?? 'there';
  const recentActivities = useMemo(() => {
    if (lists.length === 0) {
      return [{ text: 'No list activity yet. Create your first list to get started.', time: 'Now' }];
    }

    return lists.slice(0, 4).map((list) => {
      const done = list.items.filter((item) => item.completed).length;
      const total = list.items.length;
      if (total > 0 && done === total) {
        return { text: `Completed all items in "${list.title}"`, time: list.date || 'Today' };
      }
      if (total > 0) {
        return { text: `${done}/${total} items completed in "${list.title}"`, time: list.date || 'Today' };
      }
      return { text: `Created list "${list.title}"`, time: list.date || 'Today' };
    });
  }, [lists]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <View style={styles.headerIcon}>
              <Leaf color="white" size={24} />
            </View>
            <View>
              <Text style={styles.welcomeText}>Welcome back,</Text>
              <Text style={styles.nameText}>{firstName}</Text>
            </View>
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statsRow}>
            {[
              { icon: List, value: totalLists, label: 'Active Lists' },
              { icon: TrendingUp, value: completedItems, label: 'Items Done' },
              { icon: Clock, value: totalItems, label: 'Total Items' },
            ].map(({ icon: Icon, value, label }) => (
              <View key={label} style={styles.statCard}>
                <Icon color="#2D5016" size={24} />
                <Text style={styles.statValue}>{value}</Text>
                <Text style={styles.statLabel}>{label}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.actionsContainer}>
          <View style={styles.actionsRow}>
            <TouchableOpacity
              onPress={() => navigation.navigate('ListsTab', { screen: 'Lists' })}
              style={styles.primaryAction}
            >
              <List color="white" size={20} />
              <Text style={styles.primaryActionText}>My Lists</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => navigation.navigate('Explore', { screen: 'ExploreMain' })}
              style={styles.secondaryAction}
            >
              <Text style={styles.secondaryActionText}>Explore</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.recentContainer}>
          <Text style={styles.recentTitle}>Recent Activity</Text>
          <View style={styles.recentList}>
            {recentActivities.map((activity, index) => (
              <View key={index} style={styles.activityCard}>
                <View style={styles.activityDot} />
                <View style={styles.activityContent}>
                  <Text style={styles.activityText}>{activity.text}</Text>
                  <Text style={styles.activityTime}>{activity.time}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F0' },
  scrollView: { flex: 1 },
  header: { backgroundColor: '#2D5016', paddingHorizontal: 24, paddingTop: 32, paddingBottom: 96, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 24 },
  headerIcon: { width: 48, height: 48, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  welcomeText: { fontSize: 14, color: 'rgba(255,255,255,0.8)' },
  nameText: { fontSize: 24, fontWeight: 'bold', color: 'white' },
  statsContainer: { paddingHorizontal: 24, marginTop: -56 },
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: { flex: 1, backgroundColor: 'white', borderRadius: 16, padding: 16, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 },
  statValue: { fontSize: 24, fontWeight: 'bold', color: '#111827', marginTop: 8 },
  statLabel: { fontSize: 12, color: '#4B5563', marginTop: 4, textAlign: 'center' },
  actionsContainer: { paddingHorizontal: 24, marginTop: 24 },
  actionsRow: { flexDirection: 'row', gap: 16 },
  primaryAction: { flex: 1, backgroundColor: '#2D5016', paddingVertical: 16, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  primaryActionText: { color: 'white', fontWeight: '500', fontSize: 18 },
  secondaryAction: { flex: 1, backgroundColor: 'white', borderWidth: 2, borderColor: '#2D5016', paddingVertical: 16, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  secondaryActionText: { color: '#2D5016', fontWeight: '500', fontSize: 18 },
  recentContainer: { paddingHorizontal: 24, marginTop: 32, paddingBottom: 24 },
  recentTitle: { fontSize: 20, fontWeight: 'bold', color: '#111827', marginBottom: 16 },
  recentList: { gap: 12 },
  activityCard: { backgroundColor: 'white', borderRadius: 16, padding: 16, flexDirection: 'row', gap: 12 },
  activityDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#2D5016', marginTop: 8, flexShrink: 0 },
  activityContent: { flex: 1 },
  activityText: { color: '#1F2937', fontSize: 14, lineHeight: 22 },
  activityTime: { fontSize: 12, color: '#6B7280', marginTop: 4 },
});
