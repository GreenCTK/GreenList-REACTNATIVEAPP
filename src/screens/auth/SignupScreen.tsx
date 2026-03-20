import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft, User, AtSign, Mail, Lock, Eye, EyeOff } from 'lucide-react-native';
import { useAuth } from '../../context/AuthContext';
import { AuthStackParamList } from '../../navigation/AppNavigator';

type Props = NativeStackScreenProps<AuthStackParamList, 'Signup'>;

export default function SignupScreen({ navigation }: Props) {
  const { signupWithEmail } = useAuth();
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async () => {
    console.log('Signup submit pressed');
    setErrorMessage('');
    if (!fullName.trim() || !email.trim() || !password.trim()) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }
    try {
      setLoading(true);
      await signupWithEmail(email.trim(), password, fullName.trim());
    } catch (e: any) {
      setErrorMessage(e.message ?? 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { label: 'Full Name', value: fullName, setter: setFullName, icon: User, placeholder: 'John Doe', keyboardType: 'default' as const },
    { label: 'Username', value: username, setter: setUsername, icon: AtSign, placeholder: 'johndoe', keyboardType: 'default' as const },
    { label: 'Email', value: email, setter: setEmail, icon: Mail, placeholder: 'you@example.com', keyboardType: 'email-address' as const },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scroll} keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft color="#1F2937" size={24} />
        </TouchableOpacity>

        <Text style={styles.title}>Sign Up</Text>

        <View style={styles.logoSection}>
          <View style={styles.logoBox}>
            <User color="white" size={36} />
          </View>
        </View>

        <View style={styles.fieldsContainer}>
          {fields.map(({ label, value, setter, icon: Icon, placeholder, keyboardType }) => (
            <View key={label}>
              <Text style={styles.label}>{label}</Text>
              <View>
                <View style={styles.inputIcon}>
                  <Icon color="#9CA3AF" size={20} />
                </View>
                <TextInput
                  value={value}
                  onChangeText={setter}
                  placeholder={placeholder}
                  keyboardType={keyboardType}
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={styles.input}
                  placeholderTextColor="#9CA3AF"
                />
              </View>
            </View>
          ))}

          <View>
            <Text style={styles.label}>Password</Text>
            <View>
              <View style={styles.inputIcon}>
                <Lock color="#9CA3AF" size={20} />
              </View>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Create a strong password"
                secureTextEntry={!showPassword}
                style={styles.inputPassword}
                placeholderTextColor="#9CA3AF"
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeButton}
              >
                {showPassword ? <EyeOff color="#9CA3AF" size={20} /> : <Eye color="#9CA3AF" size={20} />}
              </TouchableOpacity>
            </View>
          </View>

          {!!errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}

          <TouchableOpacity
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.8}
            style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.submitText}>Create Account</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F0' },
  scroll: { flex: 1, paddingHorizontal: 24, paddingVertical: 32 },
  backButton: { marginBottom: 32, padding: 8, marginLeft: -8 },
  title: { fontSize: 30, fontWeight: 'bold', color: '#111827', marginBottom: 48 },
  logoSection: { alignItems: 'center', marginBottom: 48 },
  logoBox: { width: 80, height: 80, backgroundColor: '#2D5016', borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  fieldsContainer: { gap: 20 },
  label: { fontSize: 14, fontWeight: '500', color: '#374151', marginBottom: 8 },
  inputIcon: { position: 'absolute', left: 16, top: 16, zIndex: 10 },
  input: { width: '100%', paddingLeft: 48, paddingRight: 16, paddingVertical: 16, backgroundColor: 'white', borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 16, color: '#111827', fontSize: 16 },
  inputPassword: { width: '100%', paddingLeft: 48, paddingRight: 48, paddingVertical: 16, backgroundColor: 'white', borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 16, color: '#111827', fontSize: 16 },
  eyeButton: { position: 'absolute', right: 16, top: 16 },
  errorText: { color: '#B91C1C', fontSize: 14, marginTop: -4 },
  submitButton: { width: '100%', backgroundColor: '#2D5016', paddingVertical: 16, borderRadius: 16, alignItems: 'center', marginTop: 12 },
  submitButtonDisabled: { opacity: 0.7 },
  submitText: { color: 'white', fontWeight: '500', fontSize: 18 },
});
