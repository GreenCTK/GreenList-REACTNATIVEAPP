import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, SafeAreaView, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { sendPasswordResetEmail } from 'firebase/auth';
import { ArrowLeft, Eye, Lock, Users } from 'lucide-react-native';
import { AccountStackParamList } from '../../navigation/AppNavigator';
import { useAuth } from '../../context/AuthContext';
import { auth } from '../../config/firebase';

type Props = NativeStackScreenProps<AccountStackParamList, 'Privacy'>;

const VISIBILITY_OPTIONS = [
  { value: 'public', label: 'Public', description: 'Everyone can see' },
  { value: 'friends', label: 'Friends Only', description: 'Only your friends can see' },
  { value: 'private', label: 'Private', description: 'Only you can see' },
];

function RadioGroup({ value, onChange }: { value: string; onChange: (val: string) => void }) {
  return (
    <View style={s.card}>
      {VISIBILITY_OPTIONS.map((opt, idx) => (
        <TouchableOpacity key={opt.value} onPress={() => onChange(opt.value)} style={[s.radioRow, idx !== VISIBILITY_OPTIONS.length - 1 && s.borderBottom]}>
          <View><Text style={s.radioLabel}>{opt.label}</Text><Text style={s.radioDesc}>{opt.description}</Text></View>
          <View style={[s.radio, value === opt.value && s.radioSelected]}>
            {value === opt.value && <View style={s.radioDot} />}
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
}

function ToggleRow({ label, description, value, onToggle, bordered = false }: { label: string; description: string; value: boolean; onToggle: () => void; bordered?: boolean }) {
  return (
    <View style={[s.toggleRow, bordered && s.borderBottom]}>
      <View style={s.toggleInfo}><Text style={s.radioLabel}>{label}</Text><Text style={s.radioDesc}>{description}</Text></View>
      <TouchableOpacity onPress={onToggle} style={[s.toggle, value ? s.toggleOn : s.toggleOff]}>
        <View style={[s.toggleKnob, { left: value ? 26 : 4 }]} />
      </TouchableOpacity>
    </View>
  );
}

export default function PrivacyScreen({ navigation }: Props) {
  const { user } = useAuth();
  const [profileVisibility, setProfileVisibility] = useState('friends');
  const [listVisibility, setListVisibility] = useState('friends');
  const [showActivity, setShowActivity] = useState(true);
  const [allowFriendRequests, setAllowFriendRequests] = useState(true);
  const [pwdNote, setPwdNote] = useState('');
  const [pwdError, setPwdError] = useState('');

  const handleChangePassword = async () => {
    setPwdNote('');
    setPwdError('');
    const email = user?.email;
    if (!email) {
      setPwdError('No email on file for this account.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      setPwdNote('Password reset email sent. Check your inbox.');
    } catch {
      setPwdError('Could not send reset email. Try again later.');
    }
  };

  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}><ArrowLeft color="#1F2937" size={24} /></TouchableOpacity>
        <Text style={s.headerTitle}>Privacy & Security</Text>
      </View>
      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>
        <View style={s.sections}>
          <View>
            <View style={s.sectionHeader}><Eye color="#2D5016" size={20} /><Text style={s.sectionTitle}>Profile Visibility</Text></View>
            <RadioGroup value={profileVisibility} onChange={setProfileVisibility} />
          </View>
          <View>
            <View style={s.sectionHeader}><Lock color="#2D5016" size={20} /><Text style={s.sectionTitle}>List Visibility</Text></View>
            <RadioGroup value={listVisibility} onChange={setListVisibility} />
          </View>
          <View>
            <View style={s.sectionHeader}><Users color="#2D5016" size={20} /><Text style={s.sectionTitle}>Social</Text></View>
            <View style={s.card}>
              <ToggleRow label="Show Activity Status" description="Let friends see when you're active" value={showActivity} onToggle={() => setShowActivity((v) => !v)} bordered />
              <ToggleRow label="Allow Friend Requests" description="Let others send you friend requests" value={allowFriendRequests} onToggle={() => setAllowFriendRequests((v) => !v)} />
            </View>
          </View>
          {!!pwdNote && <Text style={s.pwdNote}>{pwdNote}</Text>}
          {!!pwdError && <Text style={s.pwdError}>{pwdError}</Text>}
          <TouchableOpacity style={s.changePasswordBtn} onPress={handleChangePassword}>
            <Text style={s.radioLabel}>Change Password</Text>
            <Text style={s.radioDesc}>We&apos;ll email you a reset link</Text>
          </TouchableOpacity>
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
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  card: { backgroundColor: 'white', borderRadius: 16, overflow: 'hidden' },
  radioRow: { paddingHorizontal: 16, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  borderBottom: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  radioLabel: { fontWeight: '500', color: '#111827' },
  radioDesc: { fontSize: 14, color: '#4B5563', marginTop: 4 },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: '#D1D5DB', alignItems: 'center', justifyContent: 'center' },
  radioSelected: { borderColor: '#2D5016', backgroundColor: '#2D5016' },
  radioDot: { width: 8, height: 8, backgroundColor: 'white', borderRadius: 4 },
  toggleRow: { paddingHorizontal: 16, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  toggleInfo: { flex: 1, paddingRight: 16 },
  toggle: { width: 48, height: 28, borderRadius: 14, justifyContent: 'center' },
  toggleOn: { backgroundColor: '#2D5016' },
  toggleOff: { backgroundColor: '#D1D5DB' },
  toggleKnob: { position: 'absolute', width: 20, height: 20, backgroundColor: 'white', borderRadius: 10, top: 4 },
  changePasswordBtn: { backgroundColor: 'white', borderRadius: 16, paddingHorizontal: 16, paddingVertical: 16 },
  pwdNote: { fontSize: 14, color: '#166534', marginBottom: 8 },
  pwdError: { fontSize: 14, color: '#B91C1C', marginBottom: 8 },
});
