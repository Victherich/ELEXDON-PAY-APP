import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Modal,
  ActivityIndicator
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Linking from 'expo-linking';

export default function SupportScreen() {
  const router = useRouter();

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // Custom Alert Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState<'success' | 'warning'>('success');
  const [modalTitle, setModalTitle] = useState('');
  const [modalMsg, setModalMsg] = useState('');

  const showFeedback = (type: 'success' | 'warning', title: string, msg: string) => {
    setModalType(type);
    setModalTitle(title);
    setModalMsg(msg);
    setModalVisible(true);
  };

  const handleSubmit = () => {
    if (!name.trim() || !email.trim() || !message.trim()) {
      showFeedback('warning', 'Incomplete Form', 'Please fill in all fields before sending your message.');
      return;
    }

    setLoading(true);

    // Simulate sending inquiry to support dispatch
    setTimeout(() => {
      setLoading(false);
      showFeedback('success', 'Message Sent', 'Thank you for reaching out! Our support team will get back to you shortly.');
      setName('');
      setEmail('');
      setMessage('');
    }, 1200);
  };

  // Direct Communication Handlers
  const handleCall = () => {
    Linking.openURL('tel:+2347066911338');
  };

  const handleEmail = () => {
    Linking.openURL('mailto:privacy@elexdonpay.com');
  };

  const handleOpenMap = () => {
    const query = encodeURIComponent('Plot SP 795 First-Gate Mechanic Estate, Apo-Abuja, FCT, Nigeria');
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={{ flex: 1 }}
      >
        {/* HEADER BAR */}
        <View style={styles.headerBar}>
          <TouchableOpacity 
            style={styles.backButton}
            activeOpacity={0.7}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={20} color="#0f172a" />
          </TouchableOpacity>
          <Text style={styles.headerBarTitle}>Customer Support</Text>
          <View style={styles.headerPlaceholder} />
        </View>

        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          
          {/* HERO BANNER */}
          <LinearGradient
            colors={['#2563eb', '#7c3aed']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroCard}
          >
            <Text style={styles.heroTitle}>Get In Touch</Text>
            <Text style={styles.heroSubtitle}>
              We’d love to hear from you. Reach out to us for any inquiries or platform support.
            </Text>
          </LinearGradient>

          {/* QUICK DIRECT CONTACT CARDS */}
          <View style={styles.contactDetailsCard}>
            <TouchableOpacity style={styles.detailItem} activeOpacity={0.7} onPress={handleOpenMap}>
              <View style={styles.iconCircle}>
                <Ionicons name="location" size={18} color="#2563eb" />
              </View>
              <Text style={styles.detailText}>
                Plot SP 795 First-Gate Mechanic Estate, Apo-Abuja, FCT, Nigeria.
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.detailItem} activeOpacity={0.7} onPress={handleEmail}>
              <View style={styles.iconCircle}>
                <Ionicons name="mail" size={18} color="#2563eb" />
              </View>
              <Text style={[styles.detailText, styles.linkText]}>
                privacy@elexdonpay.com
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.detailItem} activeOpacity={0.7} onPress={handleCall}>
              <View style={styles.iconCircle}>
                <Ionicons name="call" size={18} color="#2563eb" />
              </View>
              <Text style={[styles.detailText, styles.linkText]}>
                +234 7066911338
              </Text>
            </TouchableOpacity>
          </View>

          {/* CONTACT FORM */}
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>Send us a message</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Your Name</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Enter full name"
                placeholderTextColor="#94a3b8"
                value={name}
                onChangeText={setName}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Your Email</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Enter email address"
                placeholderTextColor="#94a3b8"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Your Message</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                placeholder="Type your message or enquiry here..."
                placeholderTextColor="#94a3b8"
                multiline={true}
                numberOfLines={5}
                textAlignVertical="top"
                value={message}
                onChangeText={setMessage}
              />
            </View>

            <TouchableOpacity
              activeOpacity={0.85}
              disabled={loading}
              onPress={handleSubmit}
              style={styles.submitButtonWrap}
            >
              <LinearGradient
                colors={['#2563eb', '#7c3aed']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.submitButton}
              >
                {loading ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <>
                    <Ionicons name="paper-plane-outline" size={18} color="#ffffff" />
                    <Text style={styles.submitButtonText}>Send Message</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* EXTERNAL MAP DIRECT ROUTING CARD */}
          <TouchableOpacity 
            style={styles.mapCard} 
            activeOpacity={0.8}
            onPress={handleOpenMap}
          >
            <View style={styles.mapInfoLeft}>
              <Ionicons name="map-outline" size={24} color="#2563eb" />
              <View>
                <Text style={styles.mapTitle}>Office Location</Text>
                <Text style={styles.mapSub}>Tap to open in Google Maps</Text>
              </View>
            </View>
            <Ionicons name="open-outline" size={18} color="#64748b" />
          </TouchableOpacity>

        </ScrollView>

        {/* FEEDBACK MODAL */}
        <Modal
          animationType="fade"
          transparent={true}
          visible={modalVisible}
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={[
                styles.modalIconBox,
                modalType === 'success' ? styles.successIconBox : styles.warningIconBox
              ]}>
                <Ionicons 
                  name={modalType === 'success' ? 'checkmark' : 'alert'} 
                  size={32} 
                  color={modalType === 'success' ? '#16a34a' : '#d97706'} 
                />
              </View>

              <Text style={styles.modalTitle}>{modalTitle}</Text>
              <Text style={styles.modalMsg}>{modalMsg}</Text>

              <TouchableOpacity
                style={styles.modalBtn}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.modalBtnText}>OK</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    paddingTop:40
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerBarTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
  },
  headerPlaceholder: {
    width: 36,
  },
  container: {
    padding: 14,
    paddingBottom: 40,
    gap: 14,
  },
  heroCard: {
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    gap: 6,
  },
  heroTitle: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  heroSubtitle: {
    color: '#e0e7ff',
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 18,
  },
  contactDetailsCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    borderLeftWidth: 5,
    borderLeftColor: '#2563eb',
    gap: 14,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailText: {
    fontSize: 13,
    color: '#334155',
    fontWeight: '600',
    flex: 1,
    lineHeight: 18,
  },
  linkText: {
    color: '#2563eb',
    fontWeight: '700',
  },
  formCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    gap: 14,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0f172a',
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    color: '#475569',
  },
  textInput: {
    backgroundColor: '#f8fafc',
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: '#0f172a',
    fontWeight: '600',
  },
  textArea: {
    minHeight: 110,
  },
  submitButtonWrap: {
    marginTop: 6,
  },
  submitButton: {
    paddingVertical: 14,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
  mapCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  mapInfoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  mapTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  mapSub: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
  },
  // Modal Styles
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
    maxWidth: 320,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
  },
  modalIconBox: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  successIconBox: {
    backgroundColor: '#dcfce7',
  },
  warningIconBox: {
    backgroundColor: '#fef3c7',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0f172a',
    marginBottom: 6,
  },
  modalMsg: {
    fontSize: 13,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 18,
  },
  modalBtn: {
    backgroundColor: '#2563eb',
    width: '100%',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  modalBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },
});