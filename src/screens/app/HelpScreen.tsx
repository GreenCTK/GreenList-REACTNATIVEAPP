import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, SafeAreaView, StyleSheet, Linking, Platform } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft, MessageCircle, Book, Mail, ExternalLink } from 'lucide-react-native';
import { AccountStackParamList } from '../../navigation/AppNavigator';

type Props = NativeStackScreenProps<AccountStackParamList, 'Help'>;

const HELP_SECTIONS = [
  { title: 'Getting Started', articles: ['How to create your first list', 'Adding and organizing items', 'Sharing lists with friends', 'Using categories and tags'] },
  { title: 'Account & Settings', articles: ['Updating your profile', 'Managing privacy settings', 'Notification preferences', 'Changing your password'] },
  { title: 'Lists & Collaboration', articles: ['Collaborating on shared lists', 'Managing list permissions', 'Using list templates', 'Archiving and deleting lists'] },
];

const FAQS = [
  { q: 'How do I share a list?', a: 'Open any list and tap the "Share List" button. Select the friends you want to share with and tap confirm.' },
  { q: 'Can I export my lists?', a: 'Yes! Go to Settings > Manage Data to export all your lists as a CSV or PDF file.' },
  { q: 'Is my data secure?', a: 'Absolutely. We use industry-standard encryption to protect your data. Learn more in our Privacy Policy.' },
];

const SUPPORT_EMAIL = 'support@greenlist.app';

export default function HelpScreen({ navigation }: Props) {
  const [tip, setTip] = useState('');

  const openEmail = () => {
    Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=GreenList%20Help`).catch(() =>
      setTip('Could not open email app.'),
    );
  };

  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}><ArrowLeft color="#1F2937" size={24} /></TouchableOpacity>
        <Text style={s.headerTitle}>Help & Support</Text>
      </View>
      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>
        <View style={s.sections}>
          {!!tip && <Text style={s.tipText}>{tip}</Text>}
          <View style={s.quickActions}>
            <TouchableOpacity
              style={s.primaryActionBtn}
              onPress={() =>
                setTip(
                  Platform.OS === 'web'
                    ? 'Live chat is not available on web yet. Use Email Us below.'
                    : 'Live chat coming soon — use Email Us for now.',
                )
              }
            >
              <MessageCircle color="white" size={24} />
              <Text style={s.primaryActionText}>Live Chat</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.secondaryActionBtn} onPress={openEmail}>
              <Mail color="#2D5016" size={24} />
              <Text style={s.secondaryActionText}>Email Us</Text>
            </TouchableOpacity>
          </View>
          {HELP_SECTIONS.map((section) => (
            <View key={section.title}>
              <View style={s.sectionHeader}><Book color="#2D5016" size={20} /><Text style={s.sectionTitle}>{section.title}</Text></View>
              <View style={s.card}>
                {section.articles.map((article, idx) => (
                  <TouchableOpacity
                    key={article}
                    onPress={() => setTip(`"${article}" — full guides are coming soon. Check FAQs below.`)}
                    style={[s.articleRow, idx !== section.articles.length - 1 && s.borderBottom]}
                  >
                    <Text style={{ flex: 1, color: '#111827' }}>{article}</Text>
                    <ExternalLink color="#9CA3AF" size={16} />
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ))}
          <View>
            <Text style={[s.sectionTitle, { marginBottom: 12 }]}>Frequently Asked Questions</Text>
            <View style={s.card}>
              {FAQS.map((faq, idx) => (
                <View key={faq.q} style={[s.faqItem, idx !== FAQS.length - 1 && s.borderBottom]}>
                  <Text style={s.faqQ}>{faq.q}</Text>
                  <Text style={s.faqA}>{faq.a}</Text>
                </View>
              ))}
            </View>
          </View>
          <View style={s.contactCard}>
            <Text style={s.contactTitle}>Contact Us</Text>
            <Text style={s.contactText}>Email: support@greenlist.app</Text>
            <Text style={s.contactText}>Hours: Monday - Friday, 9am - 5pm EST</Text>
            <Text style={s.contactText}>Response time: Usually within 24 hours</Text>
          </View>
          <Text style={s.version}>GreenList v1.0.0</Text>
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
  tipText: { fontSize: 14, color: '#374151', backgroundColor: '#F3F4F6', padding: 12, borderRadius: 12 },
  quickActions: { flexDirection: 'row', gap: 12 },
  primaryActionBtn: { flex: 1, backgroundColor: '#2D5016', borderRadius: 16, padding: 16, alignItems: 'center', gap: 8 },
  primaryActionText: { color: 'white', fontSize: 14, fontWeight: '500' },
  secondaryActionBtn: { flex: 1, backgroundColor: 'white', borderWidth: 2, borderColor: '#2D5016', borderRadius: 16, padding: 16, alignItems: 'center', gap: 8 },
  secondaryActionText: { color: '#2D5016', fontSize: 14, fontWeight: '500' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  card: { backgroundColor: 'white', borderRadius: 16, overflow: 'hidden' },
  borderBottom: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  articleRow: { paddingHorizontal: 16, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  faqItem: { paddingHorizontal: 16, paddingVertical: 16 },
  faqQ: { fontWeight: '500', color: '#111827', marginBottom: 8 },
  faqA: { fontSize: 14, color: '#4B5563' },
  contactCard: { backgroundColor: 'white', borderRadius: 16, padding: 24 },
  contactTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827', marginBottom: 12 },
  contactText: { fontSize: 14, color: '#4B5563', marginTop: 4 },
  version: { textAlign: 'center', fontSize: 14, color: '#6B7280' },
});
