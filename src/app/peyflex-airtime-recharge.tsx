import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useApp } from '@/context/AppContext';

type NetworkOption = {
  id: string;
  name: string;
};

type AirtimeReceipt = {
  id: string;
  reference: string;
  service: string;
  recipient: string;
  amount: number;
  initial_balance: number;
  final_balance: number;
  status: string;
  created_at: string;
};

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

const NETWORK_COLORS: Record<string, string> = {
  mtn: '#eab308',
  glo: '#16a34a',
  airtel: '#dc2626',
  '9mobile': '#0d9488',
};

const DEFAULT_NETWORKS: NetworkOption[] = [
  { id: 'mtn', name: 'MTN' },
  { id: 'glo', name: 'GLO' },
  { id: 'airtel', name: 'AIRTEL' },
];

const QUICK_AMOUNTS = [100, 200, 500, 1000, 2000, 5000];

const parsePrice = (value: unknown): number => {
  const parsed = Number.parseFloat(String(value ?? '0'));
  return Number.isFinite(parsed) ? parsed : 0;
};

const formatNaira = (value: unknown): string =>
  `₦${parsePrice(value).toLocaleString('en-NG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function PeyflexAirtimeRechargeNative() {
  const router = useRouter();
  const { api_url, user, fetchUserProfileById } = useApp();

  const userId = user?.id;
  const apiBaseUrl = `${String(api_url ?? '').replace(/\/+$/, '')}/peyflex`;

  const [networks, setNetworks] = useState<NetworkOption[]>(DEFAULT_NETWORKS);
  const [selectedNetwork, setSelectedNetwork] = useState<string>('mtn');
  const [balance, setBalance] = useState<number>(() => parsePrice(user?.balance));
  const [phone, setPhone] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [loadingWallet, setLoadingWallet] = useState<boolean>(false);
  const [lastReceipt, setLastReceipt] = useState<AirtimeReceipt | null>(null);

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
    iconColor = '#2563eb'
  ) => {
    setAppModal({ visible: true, title, message, buttons, icon, iconColor });
  };

  const closeModal = () =>
    setAppModal((current) => ({ ...current, visible: false }));

  const handleModalButton = async (button: AppModalButton) => {
    closeModal();
    if (button.onPress) {
      await button.onPress();
    }
  };

  const loadNetworks = useCallback(async () => {
    if (!api_url) return;
    try {
      const res = await fetch(`${apiBaseUrl}/get_airtime_networks.php`, {
        cache: 'no-store',
      });
      const data = await res.json();

      if (data?.success && Array.isArray(data.networks) && data.networks.length > 0) {
        const normalized: NetworkOption[] = data.networks.map((n: any) => ({
          id: String(n.id).toLowerCase(),
          name: String(n.name),
        }));
        setNetworks(normalized);
        setSelectedNetwork((prev) =>
          normalized.some((n) => n.id === prev) ? prev : normalized[0].id
        );
      }
    } catch (err) {
      console.error('Failed to load Peyflex networks:', err);
    }
  }, [api_url, apiBaseUrl]);

  const loadWalletSummary = useCallback(async () => {
    if (!userId || !api_url) return;
    setLoadingWallet(true);
    try {
      const res = await fetch(
        `${apiBaseUrl}/get_wallet_summary.php?userId=${encodeURIComponent(String(userId))}`,
        { cache: 'no-store' }
      );
      const data = await res.json();
      if (data?.success) {
        setBalance(parsePrice(data.balance ?? 0));
      }
    } catch (err) {
      console.error('Failed to load wallet summary:', err);
    } finally {
      setLoadingWallet(false);
    }
  }, [api_url, apiBaseUrl, userId]);

  useEffect(() => {
    loadNetworks();
    loadWalletSummary();
  }, [loadNetworks, loadWalletSummary]);

  const numericAmount = Number(amount);
  const cleanPhone = phone.replace(/\D/g, '');

  const validateForm = (): string | null => {
    if (!selectedNetwork) {
      return 'Select a mobile network.';
    }
    if (cleanPhone.length !== 11) {
      return 'Enter a valid 11-digit phone number.';
    }
    if (!Number.isFinite(numericAmount) || numericAmount < 50 || numericAmount > 50000) {
      return 'Enter an amount between ₦50 and ₦50,000.';
    }
    if (numericAmount > balance) {
      return 'Insufficient wallet balance for this recharge.';
    }
    return null;
  };

  const handleRecharge = async () => {
    const validationError = validateForm();
    if (validationError) {
      showModal(
        'Check Details',
        validationError,
        [{ text: 'OK', variant: 'primary' }],
        'alert-circle-outline',
        '#d97706'
      );
      return;
    }

    if (!api_url) {
      showModal(
        'Configuration Error',
        'The API URL is not configured. Please try again later.',
        [{ text: 'OK', variant: 'primary' }],
        'alert-circle-outline',
        '#dc2626'
      );
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${apiBaseUrl}/purchase_airtime.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: Number(userId),
          network: selectedNetwork,
          phone: cleanPhone,
          amount: numericAmount,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(result?.error || 'Airtime recharge failed.');
      }

      const updatedBalance =
        typeof result.new_balance === 'number'
          ? result.new_balance
          : Math.max(0, balance - numericAmount);

      const previousBalance = balance;
      setBalance(updatedBalance);

      const txRecord: AirtimeReceipt = result.transaction || {
        id: Date.now().toString(),
        reference: Date.now().toString(),
        service: `${selectedNetwork.toUpperCase()} Airtime VTU`,
        recipient: cleanPhone,
        amount: numericAmount,
        initial_balance: previousBalance,
        final_balance: updatedBalance,
        status: 'success',
        created_at: new Date().toISOString(),
      };

      setLastReceipt(txRecord);
      setAmount('');

      if (typeof fetchUserProfileById === 'function' && userId) {
        await fetchUserProfileById(userId);
      }

      showModal(
        'Recharge Successful',
        `${formatNaira(txRecord.amount)} sent to ${txRecord.recipient}`,
        [{ text: 'OK', variant: 'primary' }],
        'checkmark-circle-outline',
        '#16a34a'
      );
    } catch (err: any) {
      showModal(
        'Recharge Failed',
        err?.message || 'Unable to process airtime right now.',
        [{ text: 'OK', variant: 'primary' }],
        'close-circle-outline',
        '#dc2626'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleBackToHome = () => router.replace('/(tabs)/home');

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.page}
          contentContainerStyle={styles.pageContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <View style={styles.headerRow}>
              <Text style={styles.title}>Airtime Top-Up</Text>
              <View style={styles.balanceBadge}>
                <Text style={styles.balanceBadgeText}>
                  {loadingWallet ? 'Loading...' : `Wallet: ${formatNaira(balance)}`}
                </Text>
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Network</Text>
              <View style={styles.networkGrid}>
                {networks.map((net) => {
                  const id = String(net.id).toLowerCase();
                  const active = selectedNetwork === id;
                  const accent = NETWORK_COLORS[id] || '#2563eb';
                  return (
                    <TouchableOpacity
                      key={id}
                      activeOpacity={0.85}
                      disabled={submitting}
                      style={[
                        styles.networkButton,
                        {
                          borderColor: active ? accent : '#cbd5e1',
                          backgroundColor: active ? accent : '#ffffff',
                        },
                      ]}
                      onPress={() => setSelectedNetwork(id)}
                    >
                      <Text
                        style={[
                          styles.networkButtonText,
                          active && styles.networkButtonTextActive,
                        ]}
                      >
                        {net.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Phone Number (11 digits)</Text>
              <TextInput
                style={styles.input}
                placeholder="08012345678"
                placeholderTextColor="#94a3b8"
                keyboardType="phone-pad"
                maxLength={11}
                value={phone}
                onChangeText={(text) => setPhone(text.replace(/\D/g, '').slice(0, 11))}
                editable={!submitting}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Amount (₦50 - ₦50,000)</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter amount in NGN"
                placeholderTextColor="#94a3b8"
                keyboardType="numeric"
                value={amount}
                onChangeText={(text) => setAmount(text.replace(/[^0-9.]/g, ''))}
                editable={!submitting}
              />
              <View style={styles.quickAmountRow}>
                {QUICK_AMOUNTS.map((preset) => {
                  const isSelected = numericAmount === preset;
                  return (
                    <TouchableOpacity
                      key={preset}
                      activeOpacity={0.8}
                      disabled={submitting}
                      style={[
                        styles.amountChip,
                        isSelected && styles.amountChipSelected,
                      ]}
                      onPress={() => setAmount(String(preset))}
                    >
                      <Text
                        style={[
                          styles.amountChipText,
                          isSelected && styles.amountChipTextSelected,
                        ]}
                      >
                        ₦{preset.toLocaleString('en-NG')}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <TouchableOpacity
              activeOpacity={0.85}
              disabled={submitting}
              style={[
                styles.submitButton,
                submitting && styles.submitButtonDisabled,
              ]}
              onPress={handleRecharge}
            >
              {submitting ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator size="small" color="#ffffff" />
                  <Text style={styles.submitButtonText}>Processing Recharge...</Text>
                </View>
              ) : (
                <Text style={styles.submitButtonText}>
                  {`Buy Airtime${numericAmount >= 50 ? ` (${formatNaira(numericAmount)})` : ''}`}
                </Text>
              )}
            </TouchableOpacity>

            {lastReceipt && (
              <View style={styles.receiptBox}>
                <View style={styles.receiptLine}>
                  <Text style={styles.receiptStrong}>Service</Text>
                  <Text style={styles.receiptValue}>{lastReceipt.service}</Text>
                </View>
                <View style={styles.receiptLine}>
                  <Text style={styles.receiptStrong}>Recipient</Text>
                  <Text style={styles.receiptValue}>{lastReceipt.recipient}</Text>
                </View>
                <View style={styles.receiptLine}>
                  <Text style={styles.receiptStrong}>Amount</Text>
                  <Text style={styles.receiptValue}>{formatNaira(lastReceipt.amount)}</Text>
                </View>
                <View style={styles.receiptLine}>
                  <Text style={styles.receiptStrong}>New Balance</Text>
                  <Text style={styles.receiptValue}>
                    {formatNaira(lastReceipt.final_balance)}
                  </Text>
                </View>
                <View style={styles.receiptLine}>
                  <Text style={styles.receiptStrong}>Reference</Text>
                  <Text style={styles.receiptValue}>{lastReceipt.reference}</Text>
                </View>
              </View>
            )}

            <Pressable onPress={handleBackToHome} style={styles.backButton}>
              <Ionicons name="arrow-back" size={22} color="#0B1B48" />
              <Text style={styles.backButtonText}>Back to Dashboard</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={appModal.visible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View
              style={[
                styles.modalIconWrap,
                { backgroundColor: `${appModal.iconColor}18` },
              ]}
            >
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
                    button.variant === 'secondary' && styles.modalButtonSecondary,
                    button.variant === 'danger' && styles.modalButtonDanger,
                    button.variant !== 'secondary' &&
                      button.variant !== 'danger' &&
                      styles.modalButtonPrimary,
                  ]}
                  onPress={() => void handleModalButton(button)}
                >
                  <Text
                    style={[
                      styles.modalButtonText,
                      button.variant === 'secondary' &&
                        styles.modalButtonSecondaryText,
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
  flex: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  page: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  pageContent: {
    padding: 12,
    paddingTop: 40,
    paddingBottom: 32,
    maxWidth: 820,
    width: '100%',
    alignSelf: 'center',
  },
  card: {
    backgroundColor: '#ffffff',
    // borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    padding: 14,
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    // color: '#0f172a',
    color:"#2563eb"
  },
  balanceBadge: {
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  balanceBadgeText: {
    color: '#1d4ed8',
    fontSize: 12,
    fontWeight: '700',
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  networkGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent:'center',
    alignItems:"center"
  },
  networkButton: {
    flex: 1,
    minWidth: 88,
    paddingVertical: 11,
    paddingHorizontal: 8,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  networkButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  networkButtonTextActive: {
    color: '#ffffff',
  },
  input: {
    width: '100%',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 6,
    fontSize: 13,
    color: '#0f172a',
    backgroundColor: '#ffffff',
  },
  quickAmountRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  amountChip: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#f8fafc',
  },
  amountChipSelected: {
    borderColor: '#2563eb',
    backgroundColor: '#dbeafe',
  },
  amountChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#334155',
  },
  amountChipTextSelected: {
    color: '#1e40af',
  },
  submitButton: {
    width: '100%',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 6,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  submitButtonDisabled: {
    backgroundColor: '#94a3b8',
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  receiptBox: {
    marginTop: 4,
    padding: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#86efac',
    backgroundColor: '#f0fdf4',
    gap: 4,
  },
  receiptLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 2,
  },
  receiptStrong: {
    fontSize: 12,
    fontWeight: '700',
    color: '#14532d',
  },
  receiptValue: {
    fontSize: 12,
    color: '#14532d',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    marginTop: 4,
  },
  backButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0B1B48',
    textAlign: 'center',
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
});