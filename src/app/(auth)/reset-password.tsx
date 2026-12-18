import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Modal,
  ScrollView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../context/AppContext';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();
  const { api_url } = useApp();

  const [formData, setFormData] = useState({
    email: '',
    code: '',
    new_password: '',
    confirm_password: '',
  });

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState<'success' | 'error'>('success');
  const [modalTitle, setModalTitle] = useState('');
  const [modalMessage, setModalMessage] = useState('');
  const [onModalClose, setOnModalClose] = useState<(() => void) | null>(null);

  useEffect(() => {
    if (typeof params.email === 'string' && params.email.trim() !== '') {
      setFormData((prev) => ({ ...prev, email: params.email!.trim() }));
    }
  }, [params.email]);

  const triggerPopup = (
    type: 'success' | 'error',
    title: string,
    message: string,
    action?: () => void
  ) => {
    setModalType(type);
    setModalTitle(title);
    setModalMessage(message);
    setOnModalClose(() => action || null);
    setModalVisible(true);
  };

  const updateField = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleResetPassword = async () => {
    const cleanEmail = formData.email.trim();
    const cleanCode = formData.code.replace(/\D/g, '').trim();

    if (!cleanEmail || !cleanCode || !formData.new_password || !formData.confirm_password) {
      triggerPopup(
        'error',
        'Missing Fields',
        'Please enter your email, 6-digit code, new password, and confirm password.'
      );
      return;
    }

    if (cleanCode.length !== 6) {
      triggerPopup('error', 'Invalid Code', 'Please enter the 6-digit reset code.');
      return;
    }

    if (formData.new_password.length < 6) {
      triggerPopup('error', 'Weak Password', 'Password must be at least 6 characters long.');
      return;
    }

    if (formData.new_password !== formData.confirm_password) {
      triggerPopup(
        'error',
        'Password Mismatch',
        'New password and confirm password do not match.'
      );
      return;
    }

    if (!api_url) {
      triggerPopup('error', 'Config Error', 'API base URL is not configured.');
      return;
    }

    setLoading(true);
    try {
      const baseUrl = String(api_url).replace(/\/+$/, '');
      const response = await fetch(`${baseUrl}/reset_password.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          email: cleanEmail,
          code: cleanCode,
          new_password: formData.new_password,
          confirm_password: formData.confirm_password,
        }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        triggerPopup(
          'success',
          'Password Updated',
          result.message || 'Password reset successful. You can now sign in.',
          () => router.replace('/(auth)/login')
        );
        setFormData({
          email: '',
          code: '',
          new_password: '',
          confirm_password: '',
        });
      } else {
        triggerPopup(
          'error',
          'Reset Failed',
          result.error || result.message || 'Unable to reset password.'
        );
      }
    } catch (error) {
      console.error('Reset password error:', error);
      triggerPopup(
        'error',
        'Connection Error',
        'Unable to reach the server. Please check your network.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerContainer}>
          <Text style={styles.brandTitle}>Reset Password</Text>
          <Text style={styles.brandSubtitle}>
            Enter your 6-digit code and choose a new password
          </Text>
        </View>

        <View style={styles.formContainer}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              placeholderTextColor="#94a3b8"
              value={formData.email}
              onChangeText={(text) => updateField('email', text)}
              autoCapitalize="none"
              keyboardType="email-address"
              editable={!loading}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>6-Digit Reset Code</Text>
            <TextInput
              style={styles.input}
              placeholder="123456"
              placeholderTextColor="#94a3b8"
              value={formData.code}
              onChangeText={(text) =>
                updateField('code', text.replace(/\D/g, '').slice(0, 6))
              }
              keyboardType="number-pad"
              maxLength={6}
              editable={!loading}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>New Password</Text>
            <View style={styles.passwordWrapper}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Enter new password"
                placeholderTextColor="#94a3b8"
                secureTextEntry={!showPassword}
                value={formData.new_password}
                onChangeText={(text) => updateField('new_password', text)}
                editable={!loading}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeButton}
              >
                <Text style={styles.eyeButtonText}>
                  {showPassword ? 'Hide' : 'Show'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Confirm New Password</Text>
            <View style={styles.passwordWrapper}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Confirm new password"
                placeholderTextColor="#94a3b8"
                secureTextEntry={!showConfirmPassword}
                value={formData.confirm_password}
                onChangeText={(text) => updateField('confirm_password', text)}
                editable={!loading}
              />
              <TouchableOpacity
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                style={styles.eyeButton}
              >
                <Text style={styles.eyeButtonText}>
                  {showConfirmPassword ? 'Hide' : 'Show'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            onPress={handleResetPassword}
            activeOpacity={0.85}
            disabled={loading}
          >
            <LinearGradient
              colors={['#2563eb', '#7c3aed']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.primaryButton}
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.primaryButtonText}>Reset Password</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={styles.footerContainer}>
          <Text style={styles.footerText}>Need a new code? </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/forgot-password')}>
            <Text style={styles.linkText}>Forgot Password</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footerContainer}>
          <TouchableOpacity
            style={styles.backHomeButton}
            onPress={() => router.replace('/(auth)/login')}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={18} color="#2563eb" />
            <Text style={styles.linkText}>Back to Sign In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal
        animationType="fade"
        transparent
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View
              style={[
                styles.modalIconWrap,
                modalType === 'success' ? styles.successIconWrap : styles.errorIconWrap,
              ]}
            >
              <Ionicons
                name={modalType === 'success' ? 'checkmark' : 'alert'}
                size={32}
                color={modalType === 'success' ? '#16a34a' : '#dc2626'}
              />
            </View>

            <Text style={styles.modalTitle}>{modalTitle}</Text>
            <Text style={styles.modalMessage}>{modalMessage}</Text>

            <TouchableOpacity
              style={[
                styles.modalButton,
                modalType === 'success' ? styles.successButton : styles.errorButton,
              ]}
              activeOpacity={0.8}
              onPress={() => {
                setModalVisible(false);
                if (onModalClose) onModalClose();
              }}
            >
              <Text style={styles.modalButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    paddingTop: 40,
    paddingBottom: 40,
  },
  headerContainer: { marginTop: 10 },
  brandTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#0f172a',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  brandSubtitle: { fontSize: 15, color: '#64748b', fontWeight: '500' },
  formContainer: { marginTop: 36, width: '100%', gap: 16 },
  inputGroup: { gap: 6 },
  label: { color: '#334155', fontSize: 14, fontWeight: '700' },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    padding: 16,
    color: '#0f172a',
    fontSize: 15,
  },
  passwordWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    borderRadius: 12,
  },
  passwordInput: { flex: 1, padding: 16, color: '#0f172a', fontSize: 15 },
  eyeButton: {
    paddingHorizontal: 14,
    paddingVertical: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  eyeButtonText: { color: '#2563eb', fontWeight: '700', fontSize: 13 },
  primaryButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonText: { color: '#ffffff', fontSize: 16, fontWeight: 'bold' },
  footerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  footerText: { color: '#64748b', fontSize: 14 },
  linkText: { color: '#2563eb', fontSize: 14, fontWeight: 'bold' },
  backHomeButton: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: '#ffffff',
    width: '100%',
    maxWidth: 340,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    elevation: 10,
  },
  modalIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  successIconWrap: { backgroundColor: '#dcfce7' },
  errorIconWrap: { backgroundColor: '#fee2e2' },
  modalTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0f172a',
    textAlign: 'center',
    marginBottom: 8,
  },
  modalMessage: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  modalButton: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  successButton: { backgroundColor: '#2563eb' },
  errorButton: { backgroundColor: '#dc2626' },
  modalButtonText: { color: '#ffffff', fontSize: 15, fontWeight: 'bold' },
});