import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';

export default function PrivacyPolicyScreen() {
  const router = useRouter();

  const handleOpenWebsite = () => {
    Linking.openURL('https://elexdonpay.com');
  };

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
        <Text style={styles.headerBarTitle}>Privacy Policy</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        
        {/* HERO HEADER CARD */}
        <View style={styles.heroCard}>
          <Text style={styles.heroTitle}>PRIVACY POLICY</Text>
          <TouchableOpacity onPress={handleOpenWebsite} activeOpacity={0.8}>
            <Text style={styles.heroSubtitle}>
              Elexdon Pay Connect | <Text style={styles.heroLink}>https://elexdonpay.com</Text>
            </Text>
          </TouchableOpacity>
          <Text style={styles.effectiveDate}>Effective Date: 28 June 2026</Text>
        </View>

        {/* CONTENT CARD */}
        <View style={styles.contentCard}>
          <Text style={styles.introText}>
            <Text style={styles.boldText}>Elexdon Pay Connect</Text>—a subsidiary of Elexdon Digital Technologies Limited ("Elexdon," "we," "us," "our").
          </Text>

          {/* SECTION 1 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>1. Introduction</Text>
            <Text style={styles.bodyText}>
              At Elexdon Pay Connect, we are committed to protecting the privacy and security of personal data entrusted to us. This Privacy Policy describes how we collect, use, disclose, retain, and safeguard information when you access our website, mobile application, and payment services (collectively, the "Platform"). By using the Platform, you acknowledge that you have read and understood this Policy.
            </Text>
          </View>

          {/* SECTION 2 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>2. Data Controller</Text>
            <Text style={styles.bodyText}>
              Elexdon Pay Connect Limited, with its registered office in Abuja, Federal Capital Territory, Nigeria, is the data controller responsible for the processing of your personal data under the Nigeria Data Protection Regulation, 2019.
            </Text>
          </View>

          {/* SECTION 3 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>3. Information We Collect</Text>
            <Text style={styles.bodyText}>
              We collect information necessary to provide secure bill payment and financial services:
            </Text>
            <View style={styles.bulletList}>
              <Text style={styles.bulletItem}>
                <Text style={styles.boldText}>a. Information you provide:</Text> full name, phone number, email address, Bank Verification Number (BVN), National Identification Number (NIN), residential address, date of birth, government-issued identification, and payment details.
              </Text>
              <Text style={styles.bulletItem}>
                <Text style={styles.boldText}>b. Transaction information:</Text> beneficiary details, billers, meter numbers, transaction amounts, timestamps, device identifiers, and location data for fraud prevention.
              </Text>
              <Text style={styles.bulletItem}>
                <Text style={styles.boldText}>c. Technical information:</Text> IP address, browser type, operating system, log data, and cookies.
              </Text>
              <Text style={styles.bulletItem}>
                <Text style={styles.boldText}>d. Information from third parties:</Text> identity verification providers, credit bureaus, financial institutions, and regulatory agencies as required by law.
              </Text>
            </View>
          </View>

          {/* SECTION 4 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>4. How We Use Your Information</Text>
            <Text style={styles.bodyText}>
              We process personal data strictly for defined, legitimate purposes:
            </Text>
            <View style={styles.bulletList}>
              <Text style={styles.bulletItem}>• To create, verify, and manage your account</Text>
              <Text style={styles.bulletItem}>• To process bill payments, airtime, data, and funds transfers</Text>
              <Text style={styles.bulletItem}>• To comply with Know Your Customer (KYC), Anti-Money Laundering (AML), and Counter-Terrorist Financing (CTF) obligations</Text>
              <Text style={styles.bulletItem}>• To detect, prevent, and investigate fraud and security incidents</Text>
              <Text style={styles.bulletItem}>• To provide customer support and service notifications</Text>
              <Text style={styles.bulletItem}>• To improve our Platform, perform analytics, and develop new products</Text>
              <Text style={styles.bulletItem}>• To communicate material updates to our terms and policies</Text>
            </View>
          </View>

          {/* SECTION 5 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>5. Legal Basis for Processing</Text>
            <Text style={styles.bodyText}>
              We rely on contractual necessity, legal obligation, legitimate interest, and consent where required under the NDPR.
            </Text>
          </View>

          {/* SECTION 6 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>6. Disclosure of Information</Text>
            <Text style={styles.bodyText}>
              We do not sell personal data. We may disclose information only to:
            </Text>
            <View style={styles.bulletList}>
              <Text style={styles.bulletItem}>• Licensed payment processors, switching companies, and settlement banks</Text>
              <Text style={styles.bulletItem}>• Regulatory authorities including the Central Bank of Nigeria, NFIU, and NDPC</Text>
              <Text style={styles.bulletItem}>• Professional advisers, auditors, and technology service providers bound by confidentiality</Text>
              <Text style={styles.bulletItem}>• Law enforcement agencies pursuant to a valid legal request</Text>
            </View>
            <Text style={[styles.bodyText, { marginTop: 6 }]}>
              All third parties are contractually obligated to maintain equivalent data protection standards.
            </Text>
          </View>

          {/* SECTION 7 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>7. Data Security</Text>
            <Text style={styles.bodyText}>
              We implement administrative, technical, and physical safeguards including encryption in transit and at rest, multi-factor authentication, role-based access controls, and regular security audits. While we employ industry-standard measures, no system can guarantee absolute security.
            </Text>
          </View>

          {/* SECTION 8 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>8. Data Retention</Text>
            <Text style={styles.bodyText}>
              We retain personal data for as long as necessary to fulfill the purposes outlined herein, and for a minimum period required by CBN and AML regulations, typically seven years after account closure. Data is securely deleted or anonymized thereafter.
            </Text>
          </View>

          {/* SECTION 9 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>9. Your Rights</Text>
            <Text style={styles.bodyText}>
              Subject to applicable law, you have the right to request access, rectification, erasure, restriction of processing, data portability, and objection to processing. Requests should be submitted in writing to our Data Protection Officer. We will respond within the statutory timeframe.
            </Text>
          </View>

          {/* SECTION 10 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>10. Cookies and Tracking Technologies</Text>
            <Text style={styles.bodyText}>
              Our Platform uses essential cookies for authentication and security, and analytical cookies to improve performance. You may manage cookie preferences through your browser settings. Disabling essential cookies may impair functionality.
            </Text>
          </View>

          {/* SECTION 11 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>11. International Data Transfers</Text>
            <Text style={styles.bodyText}>
              Where data is transferred outside Nigeria, we ensure adequate protection through approved transfer mechanisms and data processing agreements consistent with NDPR requirements.
            </Text>
          </View>

          {/* SECTION 12 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>12. Children's Privacy</Text>
            <Text style={styles.bodyText}>
              Our services are not directed to individuals under 18 years of age. We do not knowingly collect data from minors.
            </Text>
          </View>

          {/* SECTION 13 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>13. Changes to This Policy</Text>
            <Text style={styles.bodyText}>
              We may update this Privacy Policy periodically to reflect operational, legal, or regulatory changes. The revised version will be published on our Platform with an updated effective date.
            </Text>
          </View>

          {/* SECTION 14 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>14. Contact Us</Text>
            <Text style={styles.bodyText}>
              For inquiries, complaints, or to exercise your data subject rights, please contact:
            </Text>
            <View style={styles.contactCard}>
              <Text style={styles.contactHeader}>Data Protection Officer</Text>
              <Text style={styles.contactText}>Elexdon Pay Connect</Text>
              <Text style={styles.contactText}>Email: privacy@elexdonpay.com</Text>
              <Text style={styles.contactText}>Phone: +234 7066911338</Text>
              <Text style={styles.contactText}>
                Address: Plot SP 795 First-Gate Mechanic Estate, Apo-Abuja, FCT, Nigeria.
              </Text>
            </View>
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
    backgroundColor: '#0f172a',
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
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '600',
  },
  heroLink: {
    color: '#60a5fa',
    textDecorationLine: 'underline',
  },
  effectiveDate: {
    color: '#cbd5e1',
    fontSize: 11,
    fontWeight: '500',
    marginTop: 4,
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
    lineHeight: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    paddingBottom: 12,
  },
  boldText: {
    fontWeight: '800',
    color: '#0f172a',
  },
  section: {
    gap: 6,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  bodyText: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 19,
  },
  bulletList: {
    gap: 6,
    marginTop: 4,
    paddingLeft: 4,
  },
  bulletItem: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 19,
  },
  contactCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    gap: 3,
    marginTop: 6,
  },
  contactHeader: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  contactText: {
    fontSize: 12,
    color: '#334155',
    lineHeight: 17,
  },
});