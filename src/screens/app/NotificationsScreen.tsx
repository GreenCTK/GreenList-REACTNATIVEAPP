import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, SafeAreaView, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft } from 'lucide-react-native';
import { AccountStackParamList } from '../../navigation/AppNavigator';

type Props = NativeStackScreenProps<AccountStackParamList, 'Notifications'>;
type SettingKey = 'pushNotifications' | 'listUpdates' | 'friendRequests' | 'sharedLists' | 'listReminders' | 'emailNotifications' | 'weeklyDigest';

function ToggleRow({ label, description, value, onToggle, bordered = true }: { label: string; description: string; value: boolean; onToggle: () => void; bordered?: boolean }) {
  return (
    <View style={[s.toggleRow, bordered && s.toggleRowBorder]}>
      <View style={s.toggleInfo}>
        <Text style={s.toggleLabel}>{label}</Text>
        <Text style={s.toggleDesc}>{description}</Text>
      </View>
      <TouchableOpacity onPress={onToggle} style={[s.toggle, value ? s.toggleOn : s.toggleOff]}>
        <View style={[s.toggleKnob, { left: value ? 26 : 4 }]} />
      </TouchableOpacity>
    </View>
  );
}

export default function NotificationsScreen({ navigation }: Props) {
  const [settings, setSettings] = useState<Record<SettingKey, boolean>>({ pushNotifications: true, listUpdates: true, friendRequests: true, sharedLists: true, listReminders: false, emailNotifications: true, weeklyDigest: false });
  const toggle = (key: SettingKey) => setSettings((prev) => ({ ...prev, [key]: !prev[key] }));

  const sections = [
    { title: 'Push Notifications', items: [
      { key: 'pushNotifications' as SettingKey, label: 'Enable Push Notifications', description: 'Receive notifications on your device' },
      { key: 'listUpdates' as SettingKey, label: 'List Updates', description: 'When items are added or completed' },
      { key: 'friendRequests' as SettingKey, label: 'Friend Requests', description: 'When someone sends you a friend request' },
      { key: 'sharedLists' as SettingKey, label: 'Shared Lists', description: 'When someone shares a list with you' },
      { key: 'listReminders' as SettingKey, label: 'List Reminders', description: 'Reminders for your active lists' },
    ]},
    { title: 'Email Notifications', items: [
      { key: 'emailNotifications' as SettingKey, label: 'Email Notifications', description: 'Receive updates via email' },
      { key: 'weeklyDigest' as SettingKey, label: 'Weekly Digest', description: 'Summary of your activity each week' },
    ]},
  ];

  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}><ArrowLeft color="#1F2937" size={24} /></TouchableOpacity>
        <Text style={s.headerTitle}>Notifications</Text>
      </View>
      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>
        <View style={s.sections}>
          {sections.map((section) => (
            <View key={section.title}>
              <Text style={s.sectionTitle}>{section.title}</Text>
              <View style={s.card}>
                {section.items.map((item, idx) => (
                  <ToggleRow key={item.key} label={item.label} description={item.description} value={settings[item.key]} onToggle={() => toggle(item.key)} bordered={idx !== section.items.length - 1} />
                ))}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F0' },
  header: { backgroundColor: 'white', paddingHorizontal: 24, paddingVertical: 24, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 2, elevation: 1, flexDirection: 'row', alignItems: 'center', gap: 16 },
  backBtn: { padding: 8, marginLeft: -8 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#111827' },
  scroll: { flex: 1, paddingHorizontal: 24, paddingVertical: 24 },
  sections: { gap: 24 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827', marginBottom: 12 },
  card: { backgroundColor: 'white', borderRadius: 16, overflow: 'hidden' },
  toggleRow: { paddingHorizontal: 16, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  toggleRowBorder: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  toggleInfo: { flex: 1, paddingRight: 16 },
  toggleLabel: { fontWeight: '500', color: '#111827' },
  toggleDesc: { fontSize: 14, color: '#4B5563', marginTop: 4 },
  toggle: { width: 48, height: 28, borderRadius: 14, justifyContent: 'center' },
  toggleOn: { backgroundColor: '#2D5016' },
  toggleOff: { backgroundColor: '#D1D5DB' },
  toggleKnob: { position: 'absolute', width: 20, height: 20, backgroundColor: 'white', borderRadius: 10, top: 4 },
});
