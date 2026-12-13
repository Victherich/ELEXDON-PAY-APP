import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  SafeAreaView
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function TermsScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* NAVIGATION HEADER WITH BACK BUTTON */}
      <View style={styles.headerBar}>
        <TouchableOpacity 
          style={styles.backButton}
          activeOpacity={0.7}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={20} color="#0f172a" />
        </TouchableOpacity>
        <Text style={styles.headerBarTitle}>Terms of Services</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        
        {/* HERO HEADER CARD */}
        <View style={styles.heroCard}>
          <Text style={styles.heroTitle}>Terms of Services</Text>
          <Text style={styles.heroSubtitle}>Welcome to Elexdon Pay Connect</Text>
        </View>

        {/* CONTENT CARD */}
        <View style={styles.contentCard}>
          <Text style={styles.introText}>
            <Text style={styles.boldText}>Elexdon Pay Connect</Text> is an online payment platform that enables you to pay bills quickly and securely. Please read these Terms of Service carefully before using our platform. By accessing or using Elexdon Pay Connect, you agree to be bound by these Terms and by any additional terms that apply to specific features. If you do not agree, you must not use the service.
          </Text>

          {/* SECTION 1 */}
          <View style={styles.termSection}>
            <Text style={styles.sectionTitle}>1. Description of Service</Text>
            <Text style={styles.bodyText}>
              Elexdon Pay Connect provides a digital channel for making payments for everyday bills and services, including electricity, education fees, airtime top-ups, cable TV subscriptions, data bundles, and internet services. Payments may be initiated from a computer or mobile device through your Elexdon Pay Connect account.
            </Text>
          </View>

          {/* SECTION 2 */}
          <View style={styles.termSection}>
            <Text style={styles.sectionTitle}>2. Your Account</Text>
            <Text style={styles.bodyText}>
              To use the service, you must create an account and provide accurate, complete, and current information. You are responsible for maintaining the confidentiality of your login credentials and for all activities that occur under your account. You must notify Elexdon Pay Connect immediately of any unauthorized use or suspected security breach.
            </Text>
          </View>

          {/* SECTION 3 */}
          <View style={styles.termSection}>
            <Text style={styles.sectionTitle}>3. Payments</Text>
            <Text style={styles.bodyText}>
              Elexdon Pay Connect facilitates payments to independent third-party service providers. By initiating a payment, you agree to the terms of the relevant provider in addition to these Terms. When you authorize a transaction, you instruct us to debit your selected funding source for the transaction amount plus any applicable fees. You are responsible for ensuring sufficient funds are available to complete the payment.
            </Text>
          </View>

          {/* SECTION 4 */}
          <View style={styles.termSection}>
            <Text style={styles.sectionTitle}>4. Fees</Text>
            <Text style={styles.bodyText}>
              We may charge processing fees, convenience fees, or service charges for certain transactions. All applicable fees will be clearly displayed to you before you confirm a payment.
            </Text>
          </View>

          {/* SECTION 5 */}
          <View style={styles.termSection}>
            <Text style={styles.sectionTitle}>5. Prohibited Activities</Text>
            <Text style={styles.bodyText}>
              You agree not to use Elexdon Pay Connect for any unlawful or unauthorized purpose, including fraud, money laundering, or terrorist financing. You will not use the service to harass, defame, threaten, or harm any person or entity, or to transmit any content that is illegal, harmful, or objectionable.
            </Text>
          </View>

          {/* SECTION 6 */}
          <View style={styles.termSection}>
            <Text style={styles.sectionTitle}>6. Termination</Text>
            <Text style={styles.bodyText}>
              Elexdon Pay Connect reserves the right to suspend, restrict, or terminate your account at any time, with or without notice, for any reason, including violation of these Terms. You may close your account at any time by contacting customer support.
            </Text>
          </View>

          {/* SECTION 7 */}
          <View style={styles.termSection}>
            <Text style={styles.sectionTitle}>7. Intellectual Property</Text>
            <Text style={styles.bodyText}>
              The platform, including all text, graphics, logos, images, software, and other materials, is owned by Elexdon Pay Connect or its licensors and is protected by copyright, trademark, and other intellectual property laws. You may not copy, modify, distribute, or use any materials without our prior written consent.
            </Text>
          </View>

          {/* SECTION 8 */}
          <View style={styles.termSection}>
            <Text style={styles.sectionTitle}>8. Disclaimer of Warranties</Text>
            <Text style={styles.bodyText}>
              The service is provided on an "as is" and "as available" basis without warranties of any kind, whether express or implied. Elexdon Pay Connect does not warrant that the service will be uninterrupted, error-free, secure, or that it will meet your specific requirements.
            </Text>
          </View>

          {/* SECTION 9 */}
          <View style={styles.termSection}>
            <Text style={styles.sectionTitle}>9. Limitation of Liability</Text>
            <Text style={styles.bodyText}>
              To the fullest extent permitted by law, Elexdon Pay Connect, its affiliates, directors, employees, and agents shall not be liable for any indirect, incidental, consequential, special, or punitive damages, or for any loss of profits, data, or goodwill, arising from your use of or inability to use the service, even if advised of the possibility of such damages. Our total liability for any claim relating to the service shall not exceed the amount of fees paid by you to Elexdon Pay Connect in the three months preceding the claim.
            </Text>
          </View>

        </View>

      </ScrollView>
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
    backgroundColor: '#2563eb',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    gap: 4,
  },
  heroTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  heroSubtitle: {
    color: '#e0e7ff',
    fontSize: 12,
    fontWeight: '600',
  },
  contentCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    gap: 16,
  },
  introText: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 19,
    borderBottomWidth: 1.5,
    borderBottomColor: '#f1f5f9',
    paddingBottom: 12,
  },
  boldText: {
    fontWeight: '800',
    color: '#0f172a',
  },
  termSection: {
    gap: 6,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#2563eb',
  },
  bodyText: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 19,
  },
});