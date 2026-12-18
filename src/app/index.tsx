import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const SERVICES = [
  'NIN & BVN SERVICES',
  'CAC SERVICES',
  'WAEC & JAMB',
  'AIRTIME & DATA',
  'BILL PAYMENTS',
  'CRYPTO',
];

export default function IndexScreen() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();

  const isNarrow = width <= 340;
  const isShort = height <= 640;
  const isVeryShort = height <= 560;
  const isWide = width >= 768;

  const horizontalPadding = isNarrow ? 12 : isWide ? 32 : 18;
  const logoSize = isVeryShort ? 52 : isShort || isNarrow ? 64 : isWide ? 104 : 84;
  const titleSize = isVeryShort ? 22 : isShort || isNarrow ? 25 : isWide ? 38 : 32;
  const btnVerticalPadding = isVeryShort ? 10 : isShort ? 12 : 14;
  const cardPaddingV = isVeryShort ? 8 : isShort ? 10 : 14;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View
        style={[
          styles.container,
          { paddingHorizontal: horizontalPadding },
          isWide && styles.containerWide,
        ]}
      >
        {/* Main Header / Tagline */}
        <View style={styles.headerContainer}>
          <Image
            source={require('../../assets/images/logo2.png')}
            style={{ width: logoSize, height: logoSize, borderRadius: 50 }}
            resizeMode="contain"
          />

          <Text
            style={[
              styles.brandTitle,
              { fontSize: titleSize, lineHeight: titleSize + 2 },
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            ELEXDON PAY
          </Text>
          <Text
            style={[
              styles.brandSubtitle,
              {
                fontSize: titleSize,
                lineHeight: titleSize + 2,
                marginBottom: isVeryShort ? 2 : 6,
              },
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            CONNECT
          </Text>

          <Text
            style={[
              styles.tagline,
              (isShort || isNarrow) && styles.taglineCompact,
            ]}
            numberOfLines={2}
            adjustsFontSizeToFit
          >
            One platform, fast and reliable digital services.
          </Text>
        </View>

        {/* Services Section */}
        <View
          style={[
            styles.servicesContainer,
            {
              paddingVertical: cardPaddingV,
              paddingHorizontal: isNarrow ? 8 : 12,
            },
          ]}
        >
          <View style={[styles.servicesGrid, { gap: isVeryShort ? 5 : 7 }]}>
            {SERVICES.map((service) => (
              <View
                key={service}
                style={[
                  styles.serviceItem,
                  (isNarrow || isVeryShort) && styles.serviceItemCompact,
                ]}
              >
                <View style={styles.serviceDot}>
                  <Ionicons
                    name="checkmark"
                    size={isVeryShort ? 8 : 10}
                    color="#7c3aed"
                  />
                </View>
                <Text
                  style={[
                    styles.serviceText,
                    (isNarrow || isVeryShort) && styles.serviceTextCompact,
                  ]}
                  numberOfLines={1}
                >
                  {service}
                </Text>
              </View>
            ))}
          </View>

          <Text
            style={[
              styles.servicesFooter,
              { marginTop: isVeryShort ? 6 : 10 },
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            <Text style={styles.footerAccent}>Fast.</Text>{' '}
            <Text style={styles.footerAccent}>Reliable.</Text> Convenient digital solutions.
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={[styles.buttonContainer, { gap: isVeryShort ? 8 : 10 }]}>
          <TouchableOpacity
            onPress={() => router.push('/(auth)/login')}
            activeOpacity={0.85}
            style={styles.buttonTouch}
          >
            <LinearGradient
              colors={['#2563eb', '#7c3aed']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[
                styles.primaryButton,
                { paddingVertical: btnVerticalPadding },
              ]}
            >
              <Text style={styles.primaryButtonText}>Sign In</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.secondaryButton,
              { paddingVertical: btnVerticalPadding },
            ]}
            onPress={() => router.push('/(auth)/register')}
            activeOpacity={0.75}
          >
            <Text style={styles.secondaryButtonText}>Create Account</Text>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footerContainer}>
          <Text style={styles.footerText} numberOfLines={1} adjustsFontSizeToFit>
            © {new Date().getFullYear()} Elexdon Pay Connect. All rights reserved.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  container: {
    flex: 1,
    width: '100%',
    justifyContent: 'space-evenly',
    paddingVertical: 6,
  },
  containerWide: {
    maxWidth: 520,
    alignSelf: 'center',
  },
  headerContainer: {
    alignItems: 'center',
  },
  brandTitle: {
    fontWeight: '900',
    color: '#0f172a',
    letterSpacing: -0.5,
    marginTop: 4,
    textAlign: 'center',
  },
  brandSubtitle: {
    fontWeight: '900',
    color: '#7c3aed',
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  tagline: {
    fontSize: 13.5,
    color: '#64748b',
    textAlign: 'center',
    paddingHorizontal: 6,
    lineHeight: 18,
    fontWeight: '500',
    maxWidth: 360,
  },
  taglineCompact: {
    fontSize: 12,
    lineHeight: 16,
  },
  servicesContainer: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 2,
    borderColor:"#2563eb"
    // borderColor: '#e9e5ff',
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  serviceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#f1f5f9',
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 6,
    gap: 5,
    maxWidth: '100%',
  },
  serviceItemCompact: {
    paddingHorizontal: 7,
    paddingVertical: 4,
    gap: 4,
  },
  serviceDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#ede9fe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#475569',
    letterSpacing: 0.2,
    flexShrink: 1,
  },
  serviceTextCompact: {
    fontSize: 8.5,
  },
  servicesFooter: {
    fontSize: 10,
    color: '#94a3b8',
    textAlign: 'center',
    fontWeight: '600',
  },
  footerAccent: {
    color: '#7c3aed',
    fontWeight: '900',
  },
  buttonContainer: {
    width: '100%',
  },
  buttonTouch: {
    width: '100%',
  },
  primaryButton: {
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#2563eb',
    fontSize: 15,
    fontWeight: '700',
  },
  footerContainer: {
    alignItems: 'center',
  },
  footerText: {
    fontSize: 10.5,
    color: '#94a3b8',
    textAlign: 'center',
    fontWeight: '500',
  },
});