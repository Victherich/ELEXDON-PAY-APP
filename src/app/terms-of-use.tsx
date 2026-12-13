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
import { LinearGradient } from 'expo-linear-gradient';

export default function TermsOfUseScreen() {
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
        <Text style={styles.headerBarTitle}>Terms of Use</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        
        {/* HERO GRADIENT HEADER CARD */}
        <LinearGradient
          colors={['#2563eb', '#7c3aed']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <Text style={styles.heroTitle}>Our Commitment to Excellence</Text>
          <Text style={styles.heroSubtitle}>
            Building the future of financial inclusion with Elexdon Pay Connect
          </Text>
        </LinearGradient>

        {/* CONTENT CARD */}
        <View style={styles.contentCard}>
          <Text style={styles.bodyText}>
            At <Text style={styles.boldBrandText}>Elexdon Pay Connect</Text>, our leadership team comprises seasoned and visionary professionals united by a commitment to advancing financial inclusion and delivering innovative, customer-centric payment solutions.
          </Text>

          <View style={styles.divider} />

          <Text style={styles.bodyText}>
            Our executives bring extensive, cross-functional expertise spanning technology, financial services, and enterprise operations. We are guided by a shared mission and a disciplined focus on execution. We are intentionally building a culture defined by excellence, accountability, and collaboration, where talent is empowered to drive sustainable growth.
          </Text>

          <View style={styles.divider} />

          <Text style={styles.bodyText}>
            Our strategic objective is to develop a secure, scalable platform that addresses the evolving needs of our customers and partners. We pursue continuous improvement and product innovation as core operating principles. We take pride in our team’s capability and in the measurable impact we are delivering across Africa and in emerging markets beyond.
          </Text>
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
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  heroTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  heroSubtitle: {
    color: '#e0e7ff',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 18,
  },
  contentCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    gap: 14,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 2,
  },
  bodyText: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 20,
    fontWeight: '500',
  },
  boldBrandText: {
    fontWeight: '900',
    color: '#2563eb',
  },
  divider: {
    height: 1,
    backgroundColor: '#f1f5f9',
  },
});