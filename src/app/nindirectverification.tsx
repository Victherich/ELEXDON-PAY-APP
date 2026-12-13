


import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useApp } from '../context/AppContext';


type AppModalButton = {
  text: string;
  variant?: 'primary' | 'secondary' | 'danger';
  onPress?: () => void | Promise<void>;
};

type AppModalState = {
  visible: boolean;
  title: string;
  message: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  buttons: AppModalButton[];
};

type SlipType = 'nin_regular' | 'nin_standard' | 'nin_premium';

type PriceItem = {
  id: string | number;
  price: string | number;
};

const SLIP_OPTIONS: { label: string; value: SlipType; priceId: string }[] = [
  { label: 'Regular', value: 'nin_regular', priceId: '1' },
  { label: 'Standard', value: 'nin_standard', priceId: '8' },
  { label: 'Premium', value: 'nin_premium', priceId: '9' },
];

const SLIP_PREVIEW_IMAGES: Record<SlipType, any> = {
  nin_regular: require('../assets/images/regular_nin_sample.png'),
  nin_standard: require('../assets/images/standard_nin_sample.png'),
  nin_premium: require('../assets/images/premium_nin_sample.png'),
};

const parsePrice = (price: unknown): number => {
  const parsed = Number.parseFloat(String(price ?? '0'));
  return Number.isFinite(parsed) ? parsed : 0;
};

export default function NINDirectVerificationScreen() {
  const router = useRouter();
  const { api_url, user, fetchUserProfileById, prices, setLatestTransaction } = useApp();

  const [slipType, setSlipType] = useState<SlipType | ''>('');
  const [ninNumber, setNinNumber] = useState('');
  const [confirmedConsent, setConfirmedConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [returnedResult, setReturnedResult] = useState<any>(null);
  const [appModal, setAppModal] = useState<AppModalState>({
    visible: false,
    title: '',
    message: '',
    icon: 'information-circle-outline',
    iconColor: '#2563eb',
    buttons: [{ text: 'OK', variant: 'primary' }],
  });

  const showModal = (
    title: string,
    message: string,
    buttons: AppModalButton[] = [{ text: 'OK', variant: 'primary' }],
    icon: keyof typeof Ionicons.glyphMap = 'information-circle-outline',
    iconColor = '#2563eb',
  ) => {
    setAppModal({ visible: true, title, message, buttons, icon, iconColor });
  };

  const closeModal = () => setAppModal((current) => ({ ...current, visible: false }));

  const handleModalButton = async (button: AppModalButton) => {
    closeModal();
    if (button.onPress) {
      // Run after the modal is dismissed so async work doesn't leave it covering the screen.
      await button.onPress();
    }
  };

  const safePrices: PriceItem[] = Array.isArray(prices) ? prices : [];

  const priceMap: Record<SlipType, number> = {
    nin_regular: parsePrice(safePrices.find((item) => String(item.id) === '1')?.price),
    nin_standard: parsePrice(safePrices.find((item) => String(item.id) === '8')?.price),
    nin_premium: parsePrice(safePrices.find((item) => String(item.id) === '9')?.price),
  };

  const serviceFee = slipType ? priceMap[slipType] : 0;
  const formattedBalance = parsePrice(user?.balance).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const handleVerificationPipeline = () => {
    if (!slipType) {
      showModal('Missing Selection', 'Please select the slip type you want to print.', [{ text: 'OK', variant: 'primary' }], 'alert-circle-outline', '#dc2626');
      return;
    }

    if (ninNumber.length !== 11 || !/^\d{11}$/.test(ninNumber)) {
      showModal('Invalid NIN', 'The National Identity Number must be exactly 11 digits.', [{ text: 'OK', variant: 'primary' }], 'alert-circle-outline', '#dc2626');
      return;
    }

    if (!confirmedConsent) {
      showModal('Consent Required', 'You must check the box to authorize this search.', [{ text: 'OK', variant: 'primary' }], 'alert-circle-outline', '#dc2626');
      return;
    }

    if (!api_url) {
      showModal('Configuration Error', 'The API URL is not configured. Please try again later.', [{ text: 'OK', variant: 'primary' }], 'alert-circle-outline', '#dc2626');
      return;
    }

    showModal(
      'Confirm Payment',
      `You will be charged ₦${serviceFee.toFixed(2)} for this NIN verification from your wallet balance. Do you want to proceed?`,
      [
        { text: 'Cancel', variant: 'secondary' },
        {
          text: 'Yes, Verify Now',
          variant: 'primary',
          onPress: async () => {
            if (loading) return;

            setLoading(true);
            setReturnedResult(null);

            try {
              const baseUrl = String(api_url).replace(/\/+$/, '');
              const response = await fetch(`${baseUrl}/verify_nin_direct.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  nin: ninNumber,
                  consent: confirmedConsent,
                  userId: user?.id,
                  cost: serviceFee,
                  slip: slipType,
                }),
              });

              let data: any;
              try {
                data = await response.json();
              } catch {
                throw new Error('The server returned an invalid response.');
              }

              if (response.ok && data?.success) {
                setReturnedResult(data.profile ?? null);
                await AsyncStorage.setItem('last_nin_verification', JSON.stringify(data));
                await fetchLatestTxAndNavigate(user?.id)

                showModal(
                  'Verification Successful',
                  'You can now download your slip.',
                  [{ text: 'OK', variant: 'primary', onPress: () => router.push('/nin-verification-success' as any) }],
                  'checkmark-circle-outline',
                  '#16a34a',
                );

                if (typeof fetchUserProfileById === 'function') {
                  await fetchUserProfileById();
                }

                setNinNumber('');
                setConfirmedConsent(false);
                setSlipType('');

              } else {
                showModal(
                  'Verification Failed',
                  data?.error || 'Could not find details for this NIN.',
                  [{ text: 'OK', variant: 'primary' }],
                  'close-circle-outline',
                  '#dc2626',
                );
              }
            } catch (error) {
              const message =
                error instanceof Error
                  ? error.message
                  : 'Could not connect to the server. Please check your internet connection.';
              showModal('Connection Error', message, [{ text: 'OK', variant: 'primary' }], 'wifi-outline', '#dc2626');
            } finally {
              setLoading(false);
            }
          },
        },
      ],
    );
  };


const fetchLatestTxAndNavigate = async (targetUserId?: string | number) => {
  const effectiveUserId = targetUserId ?? user?.id;

  if (effectiveUserId && api_url) {
    try {
      const baseUrl = String(api_url).replace(/\/+$/, '');
      const res = await fetch(
        `${baseUrl}/get_latest_transaction.php?userId=${encodeURIComponent(String(effectiveUserId))}&_t=${Date.now()}`,
        {
          headers: { 'Content-Type': 'application/json' },
        },
      );
      const json = await res.json();

      if (res.ok && json?.success) {
        setLatestTransaction(json.data ?? null);
      }
    } catch {
      // Navigate even if the latest-transaction lookup fails
    }
  }

  router.push('/nin-verification-success' as any);
};


// useEffect(()=>{
//   fetchLatestTxAndNavigate(user?.id)
// },[])


  const handleBackToHome = () => {
  router.replace("/(tabs)/home");
};



  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerBoundary}>
          <View style={styles.iconBox}>
            <Ionicons name="card-outline" size={16} color="#0f172a" />
          </View>
          <View style={styles.headerTextContainer}>
            <Text style={styles.mainTitle}>Print NIN (by ID number)</Text>
            <Text style={styles.subTitle}>Verify any National Identity Number instantly</Text>
          </View>
        </View>

        <View style={styles.walletCard}>
          <View style={styles.walletLabelCluster}>
            <Ionicons name="wallet-outline" size={12} color="#64748b" />
            <Text style={styles.walletLabelText}>Balance Available</Text>
          </View>
          <Text style={styles.walletBalanceText}>₦{formattedBalance}</Text>
        </View>

        <View style={styles.processingCard}>
          <View style={styles.inputGroup}>
            <View style={styles.stepRow}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepBadgeText}>01</Text>
              </View>
              <Text style={styles.fieldLabel}>Select Slip Type</Text>
              {slipType !== '' ? (
                <View style={styles.verifiedTag}>
                  <Ionicons name="checkmark-circle" size={10} color="#1d4ed8" />
                  <Text style={styles.verifiedTagText}>Selected</Text>
                </View>
              ) : null}
            </View>

            <View style={styles.selectorRow}>
              {SLIP_OPTIONS.map((item) => (
                <TouchableOpacity
                  key={item.value}
                  style={[
                    styles.selectorChip,
                    slipType === item.value ? styles.selectorChipActive : null,
                  ]}
                  onPress={() => setSlipType(item.value)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.selectorChipText,
                      slipType === item.value ? styles.selectorChipTextActive : null,
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.costFootnote}>Service Fee: ₦{serviceFee.toFixed(2)}</Text>

            {slipType !== '' ? (
              <View style={styles.previewContainer}>
                <Text style={styles.previewLabel}>Selected Slip Preview:</Text>
                <Image
                  source={SLIP_PREVIEW_IMAGES[slipType]}
                  style={styles.previewImage}
                  resizeMode="contain"
                />
              </View>
            ) : null}
          </View>

          <View style={styles.inputGroup}>
            <View style={styles.stepRow}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepBadgeText}>02</Text>
              </View>
              <Text style={styles.fieldLabel}>National Identity Number</Text>
              <Text
                style={[
                  styles.lengthIndicator,
                  ninNumber.length === 11 ? styles.lengthIndicatorActive : null,
                ]}
              >
                {ninNumber.length}/11 digits
              </Text>
            </View>

            <TextInput
              style={styles.textInput}
              placeholder="Enter 11-digit NIN"
              placeholderTextColor="#94a3b8"
              keyboardType="numeric"
              maxLength={11}
              value={ninNumber}
              onChangeText={(text) => setNinNumber(text.replace(/\D/g, '').slice(0, 11))}
              editable={!loading}
              accessibilityLabel="Enter 11-digit National Identity Number"
            />

            <View style={styles.privacyBox}>
              <Text style={styles.privacyText}>
                Privacy Notice: Your NIN is encrypted and securely processed. We never store
                personal data after verification.
              </Text>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <View style={styles.stepRow}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepBadgeText}>03</Text>
              </View>
              <Text style={styles.fieldLabel}>Confirmation</Text>
              {confirmedConsent ? (
                <View style={[styles.verifiedTag, styles.verifiedSuccessTag]}>
                  <Ionicons name="checkmark-circle" size={10} color="#166534" />
                  <Text style={[styles.verifiedTagText, styles.verifiedSuccessText]}>
                    Confirmed
                  </Text>
                </View>
              ) : null}
            </View>

            <TouchableOpacity
              style={styles.checkboxRow}
              activeOpacity={0.8}
              onPress={() => setConfirmedConsent((previous) => !previous)}
              disabled={loading}
            >
              <View
                style={[
                  styles.checkboxBox,
                  confirmedConsent ? styles.checkboxBoxChecked : null,
                ]}
              >
                {confirmedConsent ? (
                  <Ionicons name="checkmark" size={12} color="#ffffff" />
                ) : null}
              </View>
              <Text style={styles.checkboxLabel}>
                I hereby grant absolute authorization parameters to run validation queries
                against registry logs.
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.submitBtn, loading ? styles.submitBtnDisabled : null]}
            activeOpacity={0.8}
            disabled={loading}
            onPress={handleVerificationPipeline}
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" size="small" />
            ) : (
              <Text style={styles.submitBtnText}>Verify NIN Now</Text>
            )}
          </TouchableOpacity>

          <Pressable
  onPress={handleBackToHome}
  style={styles.backButton}
>
  <Ionicons name="arrow-back" size={24} color="#0B1B48" />
  <Text style={styles.backButtonText}>Back to Dashboard</Text>
</Pressable>

          <View style={styles.securityRow}>
            <View style={styles.securityItem}>
              <Ionicons name="lock-closed-outline" size={12} color="#94a3b8" />
              <Text style={styles.securityText}>256-bit Encrypted</Text>
            </View>
            <View style={styles.securityItem}>
              <Ionicons name="time-outline" size={12} color="#94a3b8" />
              <Text style={styles.securityText}>Instant Result</Text>
            </View>
            <View style={styles.securityItem}>
              <Ionicons name="shield-checkmark-outline" size={12} color="#94a3b8" />
              <Text style={styles.securityText}>NDPR Compliant</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={appModal.visible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={[styles.modalIconWrap, { backgroundColor: `${appModal.iconColor}18` }]}>
              <Ionicons name={appModal.icon} size={30} color={appModal.iconColor} />
            </View>
            <Text style={styles.modalTitle}>{appModal.title}</Text>
            <Text style={styles.modalMessage}>{appModal.message}</Text>
            <View style={styles.modalButtonsRow}>
              {appModal.buttons.map((button, index) => (
                <TouchableOpacity
                  key={`${button.text}-${index}`}
                  activeOpacity={0.85}
                  style={[
                    styles.modalButton,
                    button.variant === 'secondary' ? styles.modalButtonSecondary : null,
                    button.variant === 'danger' ? styles.modalButtonDanger : null,
                    button.variant !== 'secondary' && button.variant !== 'danger' ? styles.modalButtonPrimary : null,
                    appModal.buttons.length === 1 ? styles.modalSingleButton : null,
                  ]}
                  onPress={() => void handleModalButton(button)}
                >
                  <Text
                    style={[
                      styles.modalButtonText,
                      button.variant === 'secondary' ? styles.modalButtonSecondaryText : null,
                    ]}
                  >
                    {button.text}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  container: {
    padding: 14,
    paddingTop:40,
    paddingBottom: 40,
    gap: 10,
  },
  headerBoundary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    padding: 10,
  },
  iconBox: {
    width: 32,
    height: 32,
    backgroundColor: '#eef2f6',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextContainer: {
    flex: 1,
  },
  mainTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#2563eb',
  },
  subTitle: {
    fontSize: 11,
    color: '#64748b',
  },
  walletCard: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    padding: 10,
  },
  walletLabelCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  walletLabelText: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '600',
  },
  walletBalanceText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 4,
  },
  processingCard: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    padding: 10,
    gap: 10,
  },
  inputGroup: {
    gap: 6,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepBadge: {
    backgroundColor: '#0f172a',
    width: 18,
    height: 18,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBadgeText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '800',
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1e293b',
  },
  verifiedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  verifiedSuccessTag: {
    backgroundColor: '#dcfce7',
    borderColor: '#bbf7d0',
  },
  verifiedTagText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#1d4ed8',
    textTransform: 'uppercase',
  },
  verifiedSuccessText: {
    color: '#166534',
  },
  selectorRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  selectorChip: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 6,
    backgroundColor: '#f8fafc',
  },
  selectorChipActive: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  selectorChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  selectorChipTextActive: {
    color: '#2563eb',
    fontWeight: '800',
  },
  costFootnote: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2563eb',
    marginTop: 2,
  },
  previewContainer: {
    marginTop: 6,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 8,
    borderRadius: 6,
    gap: 4,
  },
  previewLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748b',
    textTransform: 'uppercase',
  },
  previewImage: {
    width: '100%',
    height: 120,
    borderRadius: 4,
  },
  lengthIndicator: {
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 'auto',
    color: '#94a3b8',
  },
  lengthIndicatorActive: {
    color: '#16a34a',
  },
  textInput: {
    width: '100%',
    padding: 10,
    fontSize: 13,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 6,
    backgroundColor: '#f8fafc',
    color: '#0f172a',
  },
  privacyBox: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 8,
    borderRadius: 6,
  },
  privacyText: {
    fontSize: 11,
    lineHeight: 16,
    color: '#64748b',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 10,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 6,
  },
  checkboxBox: {
    width: 16,
    height: 16,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
    backgroundColor: '#ffffff',
  },
  checkboxBoxChecked: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  checkboxLabel: {
    fontSize: 11,
    lineHeight: 16,
    color: '#334155',
    fontWeight: '500',
    flex: 1,
  },
  submitBtn: {
    width: '100%',
    backgroundColor: '#2563eb',
    borderRadius: 6,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnDisabled: {
    backgroundColor: '#94a3b8',
  },
  submitBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  securityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingTop: 10,
  },
  securityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  securityText: {
    fontSize: 9,
    fontWeight: '600',
    color: '#94a3b8',
    textTransform: 'uppercase',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.58)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 22,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 22,
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 12,
  },
  modalIconWrap: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
    textAlign: 'center',
    marginBottom: 8,
  },
  modalMessage: {
    fontSize: 14,
    lineHeight: 21,
    color: '#475569',
    textAlign: 'center',
    marginBottom: 20,
  },
  modalButtonsRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 10,
  },
  modalButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  modalSingleButton: {
    flex: 1,
  },
  modalButtonPrimary: {
    backgroundColor: '#2563eb',
  },
  modalButtonSecondary: {
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  modalButtonDanger: {
    backgroundColor: '#dc2626',
  },
  modalButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#ffffff',
    textAlign: 'center',
  },
  modalButtonSecondaryText: {
    color: '#334155',
  },
  backButton: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
  paddingVertical: 10,
  paddingHorizontal: 14,
  borderRadius: 10,
  backgroundColor: "#F1F5F9",
//   alignSelf: "flex-start",
},

backButtonText: {
  fontSize: 15,
  fontWeight: "600",
  color: "#0B1B48",
  textAlign: "center",
},
});
