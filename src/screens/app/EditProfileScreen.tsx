import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, SafeAreaView, ActivityIndicator, StyleSheet, Modal, Pressable } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft, Camera } from 'lucide-react-native';
import { useAuth } from '../../context/AuthContext';
import { AccountStackParamList } from '../../navigation/AppNavigator';

type Props = NativeStackScreenProps<AccountStackParamList, 'EditProfile'>;

export default function EditProfileScreen({ navigation }: Props) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ name: user?.displayName ?? '', username: user?.email?.split('@')[0] ?? '', email: user?.email ?? '', bio: 'Love creating organized lists!' });
  const [profileNote, setProfileNote] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const initials = formData.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();

  const handleSave = async () => {
    try {
      setLoading(true);
      setProfileNote('');
      navigation.goBack();
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Failed to save profile.';
      setProfileNote(message);
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { label: 'Full Name', key: 'name' as const, placeholder: 'John Doe', keyboard: 'default' as const },
    { label: 'Username', key: 'username' as const, placeholder: 'johndoe', keyboard: 'default' as const },
    { label: 'Email', key: 'email' as const, placeholder: 'you@example.com', keyboard: 'email-address' as const },
  ];

  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}><ArrowLeft color="#1F2937" size={24} /></TouchableOpacity>
        <Text style={s.headerTitle}>Edit Profile</Text>
        <TouchableOpacity onPress={handleSave} disabled={loading}>
          {loading ? <ActivityIndicator color="#2D5016" size="small" /> : <Text style={s.saveText}>Save</Text>}
        </TouchableOpacity>
      </View>
      <ScrollView style={s.scroll} keyboardShouldPersistTaps="handled">
        {!!profileNote && <Text style={s.profileNote}>{profileNote}</Text>}
        <View style={s.avatarSection}>
          <View>
            <View style={s.avatar}><Text style={s.avatarText}>{initials}</Text></View>
            <TouchableOpacity style={s.cameraBtn} onPress={() => setProfileNote('Profile photos are not available in this version yet.')}>
              <Camera color="white" size={16} />
            </TouchableOpacity>
          </View>
          <Text style={s.changePhotoText}>Tap to change photo</Text>
        </View>
        <View style={s.fieldsContainer}>
          {fields.map(({ label, key, placeholder, keyboard }) => (
            <View key={key}>
              <Text style={s.label}>{label}</Text>
              <TextInput value={formData[key]} onChangeText={(val) => setFormData({ ...formData, [key]: val })} placeholder={placeholder} placeholderTextColor="#9CA3AF" keyboardType={keyboard} autoCapitalize="none" autoCorrect={false} style={s.input} />
            </View>
          ))}
          <View>
            <Text style={s.label}>Bio</Text>
            <TextInput value={formData.bio} onChangeText={(val) => setFormData({ ...formData, bio: val })} placeholder="Tell us about yourself..." placeholderTextColor="#9CA3AF" multiline numberOfLines={3} textAlignVertical="top" style={[s.input, { minHeight: 80 }]} />
          </View>
        </View>
        <View style={s.deleteSection}>
          <TouchableOpacity onPress={() => setShowDeleteModal(true)} style={s.deleteBtn}>
            <Text style={s.deleteText}>Delete Account</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal visible={showDeleteModal} transparent animationType="fade" onRequestClose={() => setShowDeleteModal(false)}>
        <View style={s.modalOverlay}>
          <Pressable style={s.modalBackdrop} onPress={() => setShowDeleteModal(false)} />
          <View style={s.modalCard}>
            <Text style={s.modalTitle}>Delete account</Text>
            <Text style={s.modalBody}>
              Account deletion is not automated in the app yet. Remove your user in Firebase Authentication / Firestore, or contact support.
            </Text>
            <TouchableOpacity onPress={() => setShowDeleteModal(false)} style={s.modalOkBtn}>
              <Text style={s.modalOkText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F0' },
  header: { backgroundColor: 'white', paddingHorizontal: 24, paddingVertical: 24, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 2, elevation: 1, flexDirection: 'row', alignItems: 'center', gap: 16 },
  backBtn: { padding: 8, marginLeft: -8 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#111827', flex: 1 },
  saveText: { color: '#2D5016', fontWeight: '600', fontSize: 16 },
  scroll: { flex: 1, paddingHorizontal: 24, paddingVertical: 24 },
  avatarSection: { alignItems: 'center', marginBottom: 32 },
  avatar: { width: 96, height: 96, backgroundColor: '#5A8738', borderRadius: 48, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 30, fontWeight: 'bold', color: 'white' },
  cameraBtn: { position: 'absolute', bottom: 0, right: 0, width: 32, height: 32, backgroundColor: '#2D5016', borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  changePhotoText: { fontSize: 14, color: '#4B5563', marginTop: 12 },
  fieldsContainer: { gap: 16 },
  label: { fontSize: 14, fontWeight: '500', color: '#374151', marginBottom: 8 },
  input: { width: '100%', backgroundColor: 'white', borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12, color: '#111827', fontSize: 16 },
  deleteSection: { marginTop: 32, paddingTop: 24, borderTopWidth: 1, borderTopColor: '#D1D5DB' },
  deleteBtn: { width: '100%', backgroundColor: '#FEF2F2', paddingVertical: 16, borderRadius: 16, alignItems: 'center' },
  deleteText: { color: '#DC2626', fontWeight: '500' },
  profileNote: { color: '#B91C1C', marginBottom: 12, fontSize: 14 },
  modalOverlay: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  modalBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.45)' },
  modalCard: { backgroundColor: 'white', borderRadius: 16, padding: 24, zIndex: 1 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827', marginBottom: 8 },
  modalBody: { fontSize: 15, color: '#4B5563', lineHeight: 22 },
  modalOkBtn: { marginTop: 20, backgroundColor: '#2D5016', paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  modalOkText: { color: 'white', fontWeight: '600' },
});
