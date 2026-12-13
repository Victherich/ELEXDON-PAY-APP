import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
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

type PriceItem = {
  id: string | number;
  price?: string | number;
  amount?: string | number;
};

type JambPackage = {
  PRODUCT_CODE: string;
  PRODUCT_DESCRIPTION: string;
  PRODUCT_AMOUNT?: string | number;
  [key: string]: any;
};

type JambReceipt = {
  service?: string;
  recipient?: string;
  provider_status?: string;
  status?: string;
  orderid?: string | number;
  reference?: string | number;
  carddetails?: string;
  remark?: string;
  amount?: string | number;
  final_balance?: string | number;
  [key: string]: any;
};

const JAMB_PRICE_ID_BY_CODE: Record<string, string> = {
  utme: '38',
  'utme-mock': '39',
  'utme-no-mock': '40',
  mock: '41',
};

const formatNaira = (val: unknown): string => {
  const num = Number(val ?? 0);
  const safeNum = Number.isFinite(num) ? num : 0;
  return `₦${safeNum.toLocaleString('en-NG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const createRequestId = (uid?: string | number): string =>
  `jamb-${uid || 'u'}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const getCustomerPriceForPkg = (
  pkg: JambPackage | null | undefined,
  prices: PriceItem[] = [],
): number => {
  const apiFallback = Number(pkg?.PRODUCT_AMOUNT ?? 0);
  const safeFallback = Number.isFinite(apiFallback) ? apiFallback : 0;
  if (!pkg) return safeFallback;

  const code = String(pkg.PRODUCT_CODE ?? '').trim().toLowerCase();
  const targetId = JAMB_PRICE_ID_BY_CODE[code];
  if (!targetId) return safeFallback;

  const list = Array.isArray(prices) ? prices : [];
  const matched = list.find((p) => String(p.id) === targetId);
  if (!matched) {
    console.warn(`No price item found in Context for id="${targetId}" (${code}); using API fallback.`);
    return safeFallback;
  }

  const rawPrice = matched.price ?? matched.amount;
  const parsed = Number(rawPrice);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    console.warn(`Invalid price value for id="${targetId}" (${code}); using API fallback.`);
    return safeFallback;
  }

  return parsed;
};

export default function ClubConnectJambScreen() {
  const router = useRouter();
  const { api_url, user, prices = [], fetchUserProfileById } = useApp();

  const userId = user?.id;
  const normalizedBase = api_url ? String(api_url).replace(/\/+$/, '') : '';
  const apiBaseUrl = normalizedBase ? `${normalizedBase}/club_connect` : '';

  const [packages, setPackages] = useState<JambPackage[]>([]);
  const [loadingPackages, setLoadingPackages] = useState<boolean>(false);
  const [selectedExamCode, setSelectedExamCode] = useState<string>('');

  const [profileId, setProfileId] = useState<string>('');
  const [verifiedName, setVerifiedName] = useState<string>('');
  const [isVerified, setIsVerified] = useState<boolean>(false);
  const [verifying, setVerifying] = useState<boolean>(false);

  const [phoneNo, setPhoneNo] = useState<string>('');
  const [requestId, setRequestId] = useState<string>('');
  const [balance, setBalance] = useState<number>(0);
  const [loadingWallet, setLoadingWallet] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [lastReceipt, setLastReceipt] = useState<JambReceipt | null>(null);

  const [appModal, setAppModal] = useState<AppModalState>({
    visible: false,
    title: '',
    message: '',
    icon: 'information-circle-outline',
    iconColor: '#2563eb',
    buttons: [{ text: 'OK', variant: 'primary' }],
  });

  const showModal = useCallback(
    (
      title: string,
      message: string,
      buttons: AppModalButton[] = [{ text: 'OK', variant: 'primary' }],
      icon: keyof typeof Ionicons.glyphMap = 'information-circle-outline',
      iconColor = '#2563eb',
    ) => {
      setAppModal({ visible: true, title, message, buttons, icon, iconColor });
    },
    [],
  );

  const closeModal = () => setAppModal((current) => ({ ...current, visible: false }));

  const handleModalButton = async (button: AppModalButton) => {
    closeModal();
    if (button.onPress) {
      await button.onPress();
    }
  };

  const loadWalletBalance = useCallback(async () => {
    if (!userId || !apiBaseUrl) return;
    setLoadingWallet(true);
    try {
      const res = await fetch(
        `${apiBaseUrl}/get_wallet_summary.php?userId=${encodeURIComponent(String(userId))}&_t=${Date.now()}`,
        {
          cache: 'no-store',
          headers: { 'Cache-Control': 'no-store' },
        },
      );
      const data = await res.json();
      if (data?.success) {
        setBalance(Number(data.balance ?? 0));
      }
    } catch (err) {
      console.error('Wallet load error:', err);
    } finally {
      setLoadingWallet(false);
    }
  }, [apiBaseUrl, userId]);

  const loadJambPackages = useCallback(async () => {
    if (!apiBaseUrl) return;
    setLoadingPackages(true);
    try {
      const res = await fetch(`${apiBaseUrl}/jamb_packages.php`, {
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-store' },
      });
      const data = await res.json();
      const list: JambPackage[] = Array.isArray(data?.EXAM_TYPE) ? data.EXAM_TYPE : [];
      if (!res.ok || !data?.success || list.length === 0) {
        throw new Error(data?.error || 'Failed to load JAMB packages.');
      }
      setPackages(list);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load JAMB packages.';
      showModal(
        'Packages Unavailable',
        message,
        [{ text: 'OK', variant: 'primary' }],
        'close-circle-outline',
        '#dc2626',
      );
    } finally {
      setLoadingPackages(false);
    }
  }, [apiBaseUrl, showModal]);

  useEffect(() => {
    void loadWalletBalance();
    void loadJambPackages();
  }, [loadWalletBalance, loadJambPackages]);

  const safePrices: PriceItem[] = Array.isArray(prices) ? prices : [];
  const selectedPkg = packages.find((p) => p.PRODUCT_CODE === selectedExamCode) || null;
  const apiPackagePrice = selectedPkg ? Number(selectedPkg.PRODUCT_AMOUNT ?? 0) : 0;
  const customerPrice = selectedPkg ? getCustomerPriceForPkg(selectedPkg, safePrices) : 0;

  const resetVerificationAndRef = () => {
    setIsVerified(false);
    setVerifiedName('');
    setRequestId('');
  };

  const handleSelectPackage = (productCode: string) => {
    setSelectedExamCode(productCode);
    resetVerificationAndRef();
  };

  const handleVerifyProfile = async () => {
    if (verifying) return;

    const cleanExam = selectedExamCode.trim();
    const cleanProfile = profileId.trim();

    if (!apiBaseUrl) {
      showModal(
        'Configuration Error',
        'The API URL is not configured. Please try again later.',
        [{ text: 'OK', variant: 'primary' }],
        'alert-circle-outline',
        '#dc2626',
      );
      return;
    }

    if (!cleanExam) {
      showModal(
        'Select Package',
        'Select a JAMB examination product first.',
        [{ text: 'OK', variant: 'primary' }],
        'alert-circle-outline',
        '#dc2626',
      );
      return;
    }

    if (!cleanProfile) {
      showModal(
        'Profile ID Required',
        'Enter the JAMB Profile ID to verify.',
        [{ text: 'OK', variant: 'primary' }],
        'alert-circle-outline',
        '#dc2626',
      );
      return;
    }

    setVerifying(true);
    setIsVerified(false);
    setVerifiedName('');

    try {
      const res = await fetch(`${apiBaseUrl}/verify_jamb_profile.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ExamType: cleanExam,
          ProfileID: cleanProfile,
        }),
      });

      let data: any;
      try {
        data = await res.json();
      } catch {
        throw new Error('The server returned an invalid response.');
      }

      if (!res.ok || !data?.success || data?.valid === false) {
        throw new Error(data?.error || 'JAMB profile verification failed.');
      }

      const customerName = String(data.customer_name || 'Verified Profile');
      setIsVerified(true);
      setVerifiedName(customerName);

      showModal(
        'Profile Verified',
        data.customer_name ? `Candidate: ${data.customer_name}` : 'JAMB Profile ID verified.',
        [{ text: 'OK', variant: 'primary' }],
        'checkmark-circle-outline',
        '#16a34a',
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'JAMB profile verification failed.';
      showModal(
        'Verification Failed',
        message,
        [{ text: 'OK', variant: 'primary' }],
        'close-circle-outline',
        '#dc2626',
      );
    } finally {
      setVerifying(false);
    }
  };

  const handlePurchaseJamb = () => {
    if (submitting) return;

    const cleanPhone = phoneNo.replace(/[^\d+]/g, '').trim();
    const cleanProfile = profileId.trim();

    if (!apiBaseUrl) {
      showModal(
        'Configuration Error',
        'The API URL is not configured. Please try again later.',
        [{ text: 'OK', variant: 'primary' }],
        'alert-circle-outline',
        '#dc2626',
      );
      return;
    }

    if (!userId) {
      showModal(
        'Session Error',
        'User session not found. Please log in again.',
        [{ text: 'OK', variant: 'primary' }],
        'alert-circle-outline',
        '#dc2626',
      );
      return;
    }

    if (!selectedPkg || !selectedExamCode) {
      showModal(
        'Select Package',
        'Choose a JAMB package.',
        [{ text: 'OK', variant: 'primary' }],
        'alert-circle-outline',
        '#dc2626',
      );
      return;
    }

    if (!cleanProfile || !isVerified) {
      showModal(
        'Verify Profile',
        'Verify the JAMB Profile ID before purchasing.',
        [{ text: 'OK', variant: 'primary' }],
        'alert-circle-outline',
        '#dc2626',
      );
      return;
    }

    if (!cleanPhone) {
      showModal(
        'Phone Required',
        'Enter a valid phone number.',
        [{ text: 'OK', variant: 'primary' }],
        'alert-circle-outline',
        '#dc2626',
      );
      return;
    }

    if (customerPrice > 0 && customerPrice > balance) {
      showModal(
        'Insufficient Balance',
        `Your wallet balance (${formatNaira(balance)}) is lower than ${formatNaira(customerPrice)}.`,
        [{ text: 'OK', variant: 'primary' }],
        'alert-circle-outline',
        '#dc2626',
      );
      return;
    }

    const activeReqId = requestId || createRequestId(userId);
    if (!requestId) {
      setRequestId(activeReqId);
    }

    setSubmitting(true);

    void (async () => {
      try {
        const res = await fetch(`${apiBaseUrl}/purchase_jamb.php`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: Number(userId),
            ExamType: selectedExamCode,
            ProfileID: cleanProfile,
            PhoneNo: cleanPhone,
            RequestID: activeReqId,
            amount: customerPrice,
            provider_amount: apiPackagePrice,
            product_description: selectedPkg.PRODUCT_DESCRIPTION,
          }),
        });

        let data: any;
        try {
          data = await res.json();
        } catch {
          throw new Error('The server returned an invalid response.');
        }

        if (!res.ok || !data?.success) {
          if (data?.outcome === 'UNKNOWN') {
            showModal(
              'Status Uncertain — Do Not Resubmit Yet',
              `${data.error || 'Transaction status is pending verification.'} Retained RequestID: ${
                data.requestid || activeReqId
              }`,
              [{ text: 'OK', variant: 'primary' }],
              'warning-outline',
              '#d97706',
            );
            return;
          }
          throw new Error(data?.error || 'JAMB order failed.');
        }

        if (typeof data.new_balance === 'number') {
          setBalance(data.new_balance);
        } else {
          await loadWalletBalance();
        }

        if (typeof fetchUserProfileById === 'function') {
          await fetchUserProfileById();
        }

        setLastReceipt(data.transaction || null);
        setRequestId('');

        const provStatus = data.provider_status || data.status || 'ORDER_RECEIVED';
        const isCompleted = Boolean(data.is_completed);

        showModal(
          isCompleted ? 'JAMB Order Completed' : `Order Status: ${provStatus}`,
          `RequestID: ${data.requestid || activeReqId}`,
          [{ text: 'OK', variant: 'primary' }],
          isCompleted ? 'checkmark-circle-outline' : 'information-circle-outline',
          isCompleted ? '#16a34a' : '#2563eb',
        );
      } catch (err) {
        const message = err instanceof Error ? err.message : 'JAMB order failed.';
        showModal(
          'Purchase Failed',
          message,
          [{ text: 'OK', variant: 'primary' }],
          'close-circle-outline',
          '#dc2626',
        );
      } finally {
        setSubmitting(false);
      }
    })();
  };

  const handleBackToHome = () => {
    router.replace('/(tabs)/home');
  };

  const visiblePackages = packages.filter(
    (_, index) => index !== 0 && index !== packages.length - 1,
  );

  const isSubmitDisabled = submitting || !isVerified || !selectedPkg;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerBoundary}>
          <View style={styles.iconBox}>
            <Ionicons name="document-text-outline" size={16} color="#0f172a" />
          </View>
          <View style={styles.headerTextContainer}>
            <Text style={styles.mainTitle}>JAMB PIN / e-PIN Purchase</Text>
            <Text style={styles.subTitle}>Verify Profile ID and purchase JAMB e-PIN</Text>
          </View>
        </View>

        <View style={styles.walletCard}>
          <View style={styles.walletLabelCluster}>
            <Ionicons name="wallet-outline" size={12} color="#64748b" />
            <Text style={styles.walletLabelText}>Wallet Balance</Text>
          </View>
          <Text style={styles.walletBalanceText}>
            {loadingWallet ? 'Loading...' : formatNaira(balance)}
          </Text>
        </View>

        <View style={styles.processingCard}>
          <View style={styles.inputGroup}>
            <View style={styles.stepRow}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepBadgeText}>01</Text>
              </View>
              <Text style={styles.fieldLabel}>JAMB Package (ExamType)</Text>
              {selectedExamCode !== '' ? (
                <View style={styles.verifiedTag}>
                  <Ionicons name="checkmark-circle" size={10} color="#1d4ed8" />
                  <Text style={styles.verifiedTagText}>Selected</Text>
                </View>
              ) : null}
            </View>

            {loadingPackages ? (
              <View style={styles.loadingInlineRow}>
                <ActivityIndicator size="small" color="#2563eb" />
                <Text style={styles.helperText}>Loading packages...</Text>
              </View>
            ) : visiblePackages.length === 0 ? (
              <Text style={styles.helperText}>No JAMB packages available</Text>
            ) : (
              <View style={styles.packageList}>
                {visiblePackages.map((pkg) => {
                  const isSelected = pkg.PRODUCT_CODE === selectedExamCode;
                  const pkgCustomerPrice = getCustomerPriceForPkg(pkg, safePrices);
                  return (
                    <TouchableOpacity
                      key={pkg.PRODUCT_CODE}
                      style={[
                        styles.packageOption,
                        isSelected ? styles.packageOptionActive : null,
                      ]}
                      onPress={() => handleSelectPackage(pkg.PRODUCT_CODE)}
                      activeOpacity={0.8}
                      disabled={submitting || loadingPackages}
                    >
                      <View style={styles.packageOptionLeft}>
                        <View
                          style={[
                            styles.radioOuter,
                            isSelected ? styles.radioOuterActive : null,
                          ]}
                        >
                          {isSelected ? <View style={styles.radioInner} /> : null}
                        </View>
                        <View style={styles.packageOptionTextWrap}>
                          <Text
                            style={[
                              styles.packageOptionTitle,
                              isSelected ? styles.packageOptionTitleActive : null,
                            ]}
                          >
                            {pkg.PRODUCT_DESCRIPTION} ({pkg.PRODUCT_CODE})
                          </Text>
                        </View>
                      </View>
                      <Text
                        style={[
                          styles.packageOptionPrice,
                          isSelected ? styles.packageOptionPriceActive : null,
                        ]}
                      >
                        {formatNaira(pkgCustomerPrice)}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>

          <View style={styles.inputGroup}>
            <View style={styles.stepRow}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepBadgeText}>02</Text>
              </View>
              <Text style={styles.fieldLabel}>JAMB Profile ID</Text>
              {isVerified ? (
                <View style={[styles.verifiedTag, styles.verifiedSuccessTag]}>
                  <Ionicons name="checkmark-circle" size={10} color="#166534" />
                  <Text style={[styles.verifiedTagText, styles.verifiedSuccessText]}>
                    Verified
                  </Text>
                </View>
              ) : null}
            </View>

            <View style={styles.profileRow}>
              <TextInput
                style={[styles.textInput, styles.profileInput]}
                placeholder="Enter JAMB Profile ID"
                placeholderTextColor="#94a3b8"
                value={profileId}
                onChangeText={(text) => {
                  setProfileId(text);
                  resetVerificationAndRef();
                }}
                editable={!submitting && !verifying}
                autoCapitalize="characters"
                accessibilityLabel="JAMB Profile ID"
              />
              <TouchableOpacity
                style={[
                  styles.verifyBtn,
                  verifying || !selectedExamCode || submitting ? styles.verifyBtnDisabled : null,
                ]}
                activeOpacity={0.8}
                disabled={verifying || !selectedExamCode || submitting}
                onPress={() => void handleVerifyProfile()}
              >
                {verifying ? (
                  <ActivityIndicator color="#ffffff" size="small" />
                ) : (
                  <Text style={styles.verifyBtnText}>Verify Profile</Text>
                )}
              </TouchableOpacity>
            </View>

            {isVerified ? (
              <View style={styles.verifiedBox}>
                <Ionicons name="person-circle-outline" size={16} color="#0369a1" />
                <Text style={styles.verifiedBoxText}>Verified: {verifiedName}</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.inputGroup}>
            <View style={styles.stepRow}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepBadgeText}>03</Text>
              </View>
              <Text style={styles.fieldLabel}>Phone Number</Text>
            </View>

            <TextInput
              style={styles.textInput}
              placeholder="08012345678 or +2348012345678"
              placeholderTextColor="#94a3b8"
              keyboardType="phone-pad"
              value={phoneNo}
              onChangeText={(text) => setPhoneNo(text)}
              editable={!submitting}
              accessibilityLabel="Phone Number"
            />
          </View>

          {selectedPkg ? (
            <View style={styles.priceBox}>
              <View style={styles.receiptLine}>
                <Text style={styles.priceLabel}>ExamType</Text>
                <Text style={styles.priceValue}>{selectedPkg.PRODUCT_CODE}</Text>
              </View>
              <View style={styles.receiptLine}>
                <Text style={styles.priceLabel}>Amount</Text>
                <Text style={styles.priceValue}>{formatNaira(customerPrice)}</Text>
              </View>
              {requestId ? (
                <View style={styles.receiptLine}>
                  <Text style={styles.priceLabel}>Retained RequestID</Text>
                  <Text style={styles.priceValue}>{requestId}</Text>
                </View>
              ) : null}
            </View>
          ) : null}

          <TouchableOpacity
            style={[styles.submitBtn, isSubmitDisabled ? styles.submitBtnDisabled : null]}
            activeOpacity={0.8}
            disabled={isSubmitDisabled}
            onPress={handlePurchaseJamb}
          >
            {submitting ? (
              <ActivityIndicator color="#ffffff" size="small" />
            ) : (
              <Text style={styles.submitBtnText}>
                Buy JAMB{customerPrice > 0 ? ` (${formatNaira(customerPrice)})` : ''}
              </Text>
            )}
          </TouchableOpacity>

          {lastReceipt ? (
            <View style={styles.receiptBox}>
              <View style={styles.receiptLine}>
                <Text style={styles.receiptLabel}>Service</Text>
                <Text style={styles.receiptValue}>{lastReceipt.service ?? '-'}</Text>
              </View>
              <View style={styles.receiptLine}>
                <Text style={styles.receiptLabel}>Profile ID</Text>
                <Text style={styles.receiptValue}>{lastReceipt.recipient ?? '-'}</Text>
              </View>
              <View style={styles.receiptLine}>
                <Text style={styles.receiptLabel}>Provider Status</Text>
                <Text style={styles.receiptValue}>
                  {lastReceipt.provider_status || lastReceipt.status || '-'}
                </Text>
              </View>
              <View style={styles.receiptLine}>
                <Text style={styles.receiptLabel}>Order ID</Text>
                <Text style={styles.receiptValue}>
                  {String(lastReceipt.orderid || lastReceipt.reference || '-')}
                </Text>
              </View>
              <View style={styles.receiptLine}>
                <Text style={styles.receiptLabel}>RequestID</Text>
                <Text style={styles.receiptValue}>{String(lastReceipt.reference || '-')}</Text>
              </View>
              {lastReceipt.carddetails ? (
                <View style={styles.receiptLine}>
                  <Text style={styles.receiptLabel}>PIN / Details</Text>
                  <Text style={styles.receiptValue}>{lastReceipt.carddetails}</Text>
                </View>
              ) : null}
              {lastReceipt.remark ? (
                <View style={styles.receiptLine}>
                  <Text style={styles.receiptLabel}>Remark</Text>
                  <Text style={styles.receiptValue}>{lastReceipt.remark}</Text>
                </View>
              ) : null}
              <View style={styles.receiptLine}>
                <Text style={styles.receiptLabel}>Amount</Text>
                <Text style={styles.receiptValue}>{formatNaira(lastReceipt.amount)}</Text>
              </View>
              <View style={styles.receiptLine}>
                <Text style={styles.receiptLabel}>New Balance</Text>
                <Text style={styles.receiptValue}>
                  {formatNaira(lastReceipt.final_balance)}
                </Text>
              </View>
            </View>
          ) : null}

          <Pressable onPress={handleBackToHome} style={styles.backButton}>
            <Ionicons name="arrow-back" size={20} color="#0B1B48" />
            <Text style={styles.backButtonText}>Back to Dashboard</Text>
          </Pressable>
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
                    button.variant !== 'secondary' && button.variant !== 'danger'
                      ? styles.modalButtonPrimary
                      : null,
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
    paddingTop: 40,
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
  loadingInlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  helperText: {
    fontSize: 11,
    color: '#64748b',
  },
  packageList: {
    gap: 8,
    marginTop: 2,
  },
  packageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 6,
    backgroundColor: '#f8fafc',
  },
  packageOptionActive: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  packageOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  radioOuter: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#94a3b8',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
  },
  radioOuterActive: {
    borderColor: '#2563eb',
  },
  radioInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#2563eb',
  },
  packageOptionTextWrap: {
    flex: 1,
  },
  packageOptionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  packageOptionTitleActive: {
    color: '#1e40af',
    fontWeight: '700',
  },
  packageOptionPrice: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  packageOptionPriceActive: {
    color: '#2563eb',
    fontWeight: '800',
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 8,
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
  profileInput: {
    flex: 1,
    width: undefined,
  },
  verifyBtn: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#0284c7',
    backgroundColor: '#0284c7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifyBtnDisabled: {
    backgroundColor: '#94a3b8',
    borderColor: '#94a3b8',
  },
  verifyBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  verifiedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#bae6fd',
    backgroundColor: '#f0f9ff',
  },
  verifiedBoxText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0369a1',
    flex: 1,
  },
  priceBox: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 6,
    padding: 10,
    gap: 4,
  },
  priceLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  priceValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
    flexShrink: 1,
    textAlign: 'right',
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
  receiptBox: {
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#86efac',
    borderRadius: 6,
    padding: 10,
    gap: 4,
  },
  receiptLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 1,
  },
  receiptLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#14532d',
  },
  receiptValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#14532d',
    flexShrink: 1,
    textAlign: 'right',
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
});