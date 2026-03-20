import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, SafeAreaView, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft, Moon, Globe, Smartphone } from 'lucide-react-native';
import { AccountStackParamList } from '../../navigation/AppNavigator';

type Props = NativeStackScreenProps<AccountStackParamList, 'Settings'>;
type BooleanSettingKey = 'darkMode' | 'autoSave' | 'soundEffects' | 'hapticFeedback';

function ToggleRow({ label, description, value, onToggle, bordered = false }: { label: string; description: string; value: boolean; onToggle: () => void; bordered?: boolean }) {
  return (
    <View style={[s.toggleRow, bordered && s.borderBottom]}>
      <View style={s.toggleInfo}><Text style={s.itemLabel}>{label}</Text><Text style={s.itemDesc}>{description}</Text></View>
      <TouchableOpacity onPress={onToggle} style={[s.toggle, value ? s.toggleOn : s.toggleOff]}>
        <View style={[s.toggleKnob, { left: value ? 26 : 4 }]} />
      </TouchableOpacity>
    </View>
  );
}

const LANGUAGES = ['English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese'];

export default function SettingsScreen({ navigation }: Props) {
  const [settings, setSettings] = useState({ darkMode: false, language: 'English', autoSave: true, soundEffects: true, hapticFeedback: true });
  const [actionNote, setActionNote] = useState('');
  const toggle = (key: BooleanSettingKey) => setSettings((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}><ArrowLeft color="#1F2937" size={24} /></TouchableOpacity>
        <Text style={s.headerTitle}>App Settings</Text>
      </View>
      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>
        <View style={s.sections}>
          <View>
            <View style={s.sectionHeader}><Moon color="#2D5016" size={20} /><Text style={s.sectionTitle}>Appearance</Text></View>
            <View style={s.card}><ToggleRow label="Dark Mode" description="Use dark theme throughout the app" value={settings.darkMode} onToggle={() => toggle('darkMode')} /></View>
          </View>
          <View>
            <View style={s.sectionHeader}><Globe color="#2D5016" size={20} /><Text style={s.sectionTitle}>Language</Text></View>
            <View style={s.card}>
              {LANGUAGES.map((lang, idx) => (
                <TouchableOpacity key={lang} onPress={() => setSettings((prev) => ({ ...prev, language: lang }))} style={[s.langRow, idx !== LANGUAGES.length - 1 && s.borderBottom]}>
                  <Text style={s.itemLabel}>{lang}</Text>
                  <View style={[s.radio, settings.language === lang && s.radioSelected]}>
                    {settings.language === lang && <View style={s.radioDot} />}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View>
            <View style={s.sectionHeader}><Smartphone color="#2D5016" size={20} /><Text style={s.sectionTitle}>App Behavior</Text></View>
            <View style={s.card}>
              <ToggleRow label="Auto-save Changes" description="Automatically save list changes" value={settings.autoSave} onToggle={() => toggle('autoSave')} bordered />
              <ToggleRow label="Sound Effects" description="Play sounds for actions" value={settings.soundEffects} onToggle={() => toggle('soundEffects')} bordered />
              <ToggleRow label="Haptic Feedback" description="Vibrate for interactions" value={settings.hapticFeedback} onToggle={() => toggle('hapticFeedback')} />
            </View>
          </View>
          <View>
            <Text style={s.sectionTitle}>Storage</Text>
            {!!actionNote && <Text style={s.actionNote}>{actionNote}</Text>}
            <View style={s.storageCards}>
              <TouchableOpacity
                style={s.storageCard}
                onPress={() => setActionNote('Cache clear is not needed in this build — data loads from Firebase each session.')}
              >
                <Text style={s.itemLabel}>Clear Cache</Text>
                <Text style={s.itemDesc}>Free up space by clearing cached data</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={s.storageCard}
                onPress={() => setActionNote('Your lists live in Firestore. Use Lists tab to add, edit, or delete lists.')}
              >
                <Text style={s.itemLabel}>Manage Data</Text>
                <Text style={s.itemDesc}>View and manage your app data</Text>
              </TouchableOpacity>
            </View>
          </View>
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
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827', marginBottom: 12 },
  card: { backgroundColor: 'white', borderRadius: 16, overflow: 'hidden' },
  toggleRow: { paddingHorizontal: 16, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  borderBottom: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  toggleInfo: { flex: 1, paddingRight: 16 },
  itemLabel: { fontWeight: '500', color: '#111827' },
  itemDesc: { fontSize: 14, color: '#4B5563', marginTop: 4 },
  toggle: { width: 48, height: 28, borderRadius: 14, justifyContent: 'center' },
  toggleOn: { backgroundColor: '#2D5016' },
  toggleOff: { backgroundColor: '#D1D5DB' },
  toggleKnob: { position: 'absolute', width: 20, height: 20, backgroundColor: 'white', borderRadius: 10, top: 4 },
  langRow: { paddingHorizontal: 16, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: '#D1D5DB', alignItems: 'center', justifyContent: 'center' },
  radioSelected: { borderColor: '#2D5016', backgroundColor: '#2D5016' },
  radioDot: { width: 8, height: 8, backgroundColor: 'white', borderRadius: 4 },
  storageCards: { gap: 12 },
  storageCard: { backgroundColor: 'white', borderRadius: 16, paddingHorizontal: 16, paddingVertical: 16 },
  actionNote: { fontSize: 14, color: '#166534', marginBottom: 12 },
});
