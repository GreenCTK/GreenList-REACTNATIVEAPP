import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft, Plus } from 'lucide-react-native';
import { useAuth } from '../../context/AuthContext';
import { AuthStackParamList } from '../../navigation/AppNavigator';

type Props = NativeStackScreenProps<AuthStackParamList, 'Google'>;

export default function GoogleScreen({ navigation }: Props) {
  const { loginWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleGoogleSignIn = async () => {
    try {
      setErrorMessage('');
      setLoading(true);
      await loginWithGoogle();
    } catch (e: any) {
      setErrorMessage(e.message ?? 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scroll}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft color="#1F2937" size={24} />
        </TouchableOpacity>

        <Text style={styles.title}>Sign in with Google</Text>

        <View style={styles.logoSection}>
          <View style={styles.googleLogo}>
            <Text style={styles.googleLogoText}>G</Text>
          </View>
        </View>

        <Text style={styles.description}>
          Tap below to sign in with your Google account and continue to GreenList
        </Text>

        {!!errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}

        <TouchableOpacity
          onPress={handleGoogleSignIn}
          disabled={loading}
          style={[styles.googleButton, loading && styles.googleButtonDisabled]}
        >
          <View style={styles.googleIcon}>
            <Text style={styles.googleIconText}>G</Text>
          </View>
          {loading ? (
            <ActivityIndicator color="#2D5016" />
          ) : (
            <Text style={styles.googleButtonText}>Continue with Google</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleGoogleSignIn}
          disabled={loading}
          style={styles.anotherAccountButton}
        >
          <View style={styles.anotherAccountIcon}>
            <Plus color="#4B5563" size={20} />
          </View>
          <Text style={styles.anotherAccountText}>Use another account</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F0' },
  scroll: { flex: 1, paddingHorizontal: 24, paddingVertical: 32 },
  backButton: { marginBottom: 32, padding: 8, marginLeft: -8 },
  title: { fontSize: 30, fontWeight: 'bold', color: '#111827', marginBottom: 32 },
  logoSection: { alignItems: 'center', marginBottom: 24 },
  googleLogo: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'white', borderWidth: 1, borderColor: '#E5E7EB', alignItems: 'center', justifyContent: 'center' },
  googleLogoText: { fontSize: 30, fontWeight: 'bold', color: '#4285F4' },
  description: { textAlign: 'center', color: '#4B5563', marginBottom: 40, fontSize: 16 },
  errorText: { textAlign: 'center', color: '#B91C1C', marginBottom: 16, fontSize: 14 },
  googleButton: { width: '100%', backgroundColor: 'white', borderWidth: 1, borderColor: '#D1D5DB', paddingVertical: 16, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 16 },
  googleButtonDisabled: { opacity: 0.7 },
  googleIcon: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#4285F4', alignItems: 'center', justifyContent: 'center' },
  googleIconText: { color: 'white', fontSize: 12, fontWeight: 'bold' },
  googleButtonText: { color: '#3C4043', fontWeight: '500', fontSize: 18 },
  anotherAccountButton: { width: '100%', borderWidth: 2, borderStyle: 'dashed', borderColor: '#D1D5DB', borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
  anotherAccountIcon: { width: 40, height: 40, backgroundColor: '#F3F4F6', borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  anotherAccountText: { fontWeight: '500', color: '#374151' },
});
