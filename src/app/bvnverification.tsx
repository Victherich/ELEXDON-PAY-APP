import React, { useMemo, useState, useEffect } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useApp } from "../context/AppContext";

// Adjust these require paths if your Images folder is elsewhere in the project.
const bvnSlipSample = require("../assets/images/slip_bvn_sample.png");
const bvnCardSample = require("../assets/images/card_bvn_sample.png");

type SlipType = "slip" | "card" | "";
type ModalButton = {
  label: string;
  role?: "primary" | "secondary" | "danger";
  action?: () => void;
};
type ModalState = {
  visible: boolean;
  icon: string;
  iconColor: string;
  title: string;
  message: string;
  buttons: ModalButton[];
};

const BVNVerification = () => {
  const router = useRouter();
  const { api_url, user, fetchUserProfileById, prices, setLatestTransaction } = useApp();

  const [slipType, setSlipType] = useState<SlipType>("");
  const [bvnNumber, setBvnNumber] = useState("");
  const [confirmedConsent, setConfirmedConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [returnedResult, setReturnedResult] = useState<any>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [appModal, setAppModal] = useState<ModalState>({
    visible: false,
    icon: "alert-circle",
    iconColor: "#dc2626",
    title: "",
    message: "",
    buttons: [{ label: "OK", role: "primary" }],
  });

  const slipPriceItem = prices?.find((item: any) => String(item.id) === "13");
  const cardPriceItem = prices?.find((item: any) => String(item.id) === "14");

  const priceMap: Record<string, number | null> = {
    slip: slipPriceItem ? Number(slipPriceItem.price) : null,
    card: cardPriceItem ? Number(cardPriceItem.price) : null,
  };
  const serviceFee = Number(priceMap[slipType] || 0);
  const walletBalance = Number(user?.balance || 0);

  const selectedSlip = useMemo(() => {
    const options = [
      { value: "slip" as SlipType, label: "BVN Slip", image: bvnSlipSample },
      { value: "card" as SlipType, label: "BVN Card", image: bvnCardSample },
    ];
    return options.find((item) => item.value === slipType);
  }, [slipType]);

  const showModal = (
    title: string,
    message: string,
    icon = "alert-circle",
    iconColor = "#dc2626",
    buttons: ModalButton[] = [{ label: "OK", role: "primary" }]
  ) => {
    setAppModal({ visible: true, icon, iconColor, title, message, buttons });
  };

  const closeModal = () => setAppModal((current) => ({ ...current, visible: false }));

  const handleVerificationPipeline = () => {
    if (!slipType) {
      showModal("Missing Selection", "Please select a slip type to continue.");
      return;
    }

    if (bvnNumber.length !== 11 || !/^\d+$/.test(bvnNumber)) {
      showModal(
        "Invalid BVN",
        "The Bank Verification Number must be exactly 11 digits."
      );
      return;
    }

    if (!confirmedConsent) {
      showModal(
        "Consent Required",
        "Please check the box to confirm you have permission to verify this BVN.",
        "alert-circle",
        "#d97706"
      );
      return;
    }

    // The original web page's wallet-balance validation was commented out.
    showModal(
      "Confirm Payment",
      `You will be charged ₦${serviceFee.toFixed(
        2
      )} from your wallet to verify this BVN. Do you want to proceed?`,
      "help-circle",
      "#2563eb",
      [
        { label: "Cancel", role: "secondary", action: closeModal },
        {
          label: "Yes, Verify Now",
          role: "primary",
          action: () => {
            closeModal();
            void runVerification();
          },
        },
      ]
    );
  };

  const runVerification = async () => {
    setLoading(true);
    setReturnedResult(null);

    try {
      const baseUrl = String(api_url || "").replace(/\/+$/, "");
      const response = await fetch(`${baseUrl}/verify_bvn.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bvn: bvnNumber,
          consent: confirmedConsent,
          userId: user?.id,
          cost: serviceFee,
          slip: slipType,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setReturnedResult(data);
        await AsyncStorage.setItem("last_bvn_verification", JSON.stringify(data));
        await fetchLatestTxAndNavigate(user?.id)

        showModal(
          "Verification Successful",
          "BVN details retrieved successfully.",
          "checkmark-circle",
          "#16a34a"
        );

        router.push("/userdashboard/service/bvn-verification-success" as any);
        fetchUserProfileById();

        setBvnNumber("");
        setConfirmedConsent(false);
        setSlipType("");
      } else {
        showModal(
          "Verification Failed",
          data.error ||
            "Could not verify this BVN. Please check the number and try again."
        );
      }
    } catch (error) {
      showModal(
        "Connection Error",
        "Could not connect to the server. Please check your internet connection."
      );
    } finally {
      setLoading(false);
    }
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

  router.push('/bvn-verification-success' as any);
};



// useEffect(()=>{
//   fetchLatestTxAndNavigate(user?.id)
// },[])




  const formatBalance = (value: number) =>
    value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    const handleBackToHome = () => {
  router.replace("/(tabs)/home");
};


  return (
    <KeyboardAvoidingView
      style={styles.keyboardRoot}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Ionicons name="card-outline" size={19} color="#0f172a" />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.title}>BVN Verification</Text>
            <Text style={styles.subtitle}>
              Choose your preferred slip format and verify BVN details
            </Text>
          </View>
        </View>

        <View style={styles.layout}>
          <View style={styles.formCard}>
            {/* Step 1: Slip type selection */}
            <View style={styles.fieldGroup}>
              <View style={styles.stepRow}>
                <View style={styles.stepBadge}>
                  <Text style={styles.stepBadgeText}>01</Text>
                </View>
                <Text style={styles.label}>Select Slip Type</Text>
                {!!slipType && (
                  <View style={styles.selectedTag}>
                    <Ionicons name="checkmark-circle" size={12} color="#1d4ed8" />
                    <Text style={styles.selectedTagText}>Selected</Text>
                  </View>
                )}
              </View>

              <Pressable
                style={[styles.dropdown, dropdownOpen && styles.dropdownFocused]}
                onPress={() => setDropdownOpen((open) => !open)}
                disabled={loading}
              >
                <Text style={[styles.dropdownText, !slipType && styles.placeholder]}>
                  {selectedSlip?.label ||
                    "-- Choose between traditional slip format or modern ID card design --"}
                </Text>
                <Ionicons
                  name={dropdownOpen ? "chevron-up" : "chevron-down"}
                  size={17}
                  color="#64748b"
                />
              </Pressable>

              {dropdownOpen && (
                <View style={styles.dropdownOptions}>
                  {[
                    { value: "slip" as SlipType, label: "BVN Slip" },
                    { value: "card" as SlipType, label: "BVN Card" },
                  ].map((option) => (
                    <Pressable
                      key={option.value}
                      style={styles.dropdownOption}
                      onPress={() => {
                        setSlipType(option.value);
                        setDropdownOpen(false);
                      }}
                    >
                      <Text style={styles.dropdownOptionText}>{option.label}</Text>
                      {slipType === option.value && (
                        <Ionicons name="checkmark" size={16} color="#2563eb" />
                      )}
                    </Pressable>
                  ))}
                </View>
              )}

              <Text style={styles.costText}>Cost: ₦{serviceFee.toFixed(2)}</Text>

              {selectedSlip && (
                <View style={styles.previewContainer}>
                  <Text style={styles.previewLabel}>Selected Slip Preview:</Text>
                  <Image
                    source={selectedSlip.image}
                    style={styles.previewImage}
                    resizeMode="contain"
                    accessibilityLabel="Slip sample preview"
                  />
                </View>
              )}
            </View>

            {/* Step 2: BVN number */}
            <View style={styles.fieldGroup}>
              <View style={styles.stepRow}>
                <View style={styles.stepBadge}>
                  <Text style={styles.stepBadgeText}>02</Text>
                </View>
                <Text style={styles.label}>Bank Verification Number (BVN)</Text>
                <Text
                  style={[
                    styles.lengthIndicator,
                    bvnNumber.length === 11 && styles.lengthIndicatorActive,
                  ]}
                >
                  {bvnNumber.length}/11 digits
                </Text>
              </View>

              <TextInput
                style={styles.textInput}
                keyboardType="number-pad"
                maxLength={11}
                placeholder="Enter 11-digit BVN"
                placeholderTextColor="#94a3b8"
                value={bvnNumber}
                onChangeText={(value) => setBvnNumber(value.replace(/\D/g, ""))}
                editable={!loading}
              />

              <View style={styles.privacyNotice}>
                <Ionicons name="shield-checkmark-outline" size={15} color="#64748b" />
                <Text style={styles.privacyText}>
                  Privacy Notice: Your BVN information is encrypted and securely processed.
                  We never store your personal data after verification.
                </Text>
              </View>
            </View>

            {/* Step 3: Consent */}
            <View style={styles.fieldGroup}>
              <View style={styles.stepRow}>
                <View style={styles.stepBadge}>
                  <Text style={styles.stepBadgeText}>03</Text>
                </View>
                <Text style={styles.label}>Confirmation Consent</Text>
                {confirmedConsent && (
                  <View style={styles.confirmedTag}>
                    <Ionicons name="checkmark-circle" size={12} color="#166534" />
                    <Text style={styles.confirmedTagText}>Confirmed</Text>
                  </View>
                )}
              </View>

              <Pressable
                style={styles.consentBox}
                onPress={() => setConfirmedConsent((checked) => !checked)}
                disabled={loading}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: confirmedConsent }}
              >
                <View style={[styles.checkbox, confirmedConsent && styles.checkboxChecked]}>
                  {confirmedConsent && (
                    <Ionicons name="checkmark" size={13} color="#ffffff" />
                  )}
                </View>
                <Text style={styles.consentText}>
                  I confirm that I have obtained proper consent from the BVN owner for
                  this verification.
                </Text>
              </Pressable>
            </View>

            <Pressable
              style={[styles.submitButton, loading && styles.submitButtonDisabled]}
              onPress={handleVerificationPipeline}
              disabled={loading}
            >
              {loading ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator color="#ffffff" size="small" />
                  <Text style={styles.submitButtonText}>Checking details, please wait...</Text>
                </View>
              ) : (
                <Text style={styles.submitButtonText}>Verify BVN Now</Text>
              )}
            </Pressable>

                  <Pressable
                          onPress={handleBackToHome}
                          style={styles.backButton}
                        >
                          <Ionicons name="arrow-back" size={24} color="#0B1B48" />
                          <Text style={styles.backButtonText}>Back to Dashboard</Text>
                        </Pressable>

            <View style={styles.securityRow}>
              <View style={styles.securityItem}>
                <Ionicons name="finger-print-outline" size={13} color="#94a3b8" />
                <Text style={styles.securityText}>Secure Encryption</Text>
              </View>
              <View style={styles.securityItem}>
                <Ionicons name="time-outline" size={13} color="#94a3b8" />
                <Text style={styles.securityText}>Instant Output</Text>
              </View>
              <View style={styles.securityItem}>
                <Ionicons name="person-check-outline" size={13} color="#94a3b8" />
                <Text style={styles.securityText}>Compliant Process</Text>
              </View>
            </View>
          </View>

          {/* Wallet summary (profile/result panel was commented out in original page) */}
          <View style={styles.sidePanel}>
            <View style={styles.walletCard}>
              <View style={styles.walletLabelRow}>
                <Ionicons name="wallet-outline" size={15} color="#64748b" />
                <Text style={styles.walletLabel}>Balance Available</Text>
              </View>
              <Text style={styles.walletBalance}>₦{formatBalance(walletBalance)}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Cross-platform replacement for SweetAlert2 */}
      <Modal
        transparent
        visible={appModal.visible}
        animationType="fade"
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={[styles.modalIconCircle, { backgroundColor: `${appModal.iconColor}18` }]}>
              <Ionicons
                name={appModal.icon as any}
                size={30}
                color={appModal.iconColor}
              />
            </View>
            <Text style={styles.modalTitle}>{appModal.title}</Text>
            <Text style={styles.modalMessage}>{appModal.message}</Text>
            <View style={styles.modalButtons}>
              {appModal.buttons.map((button, index) => (
                <Pressable
                  key={`${button.label}-${index}`}
                  style={[
                    styles.modalButton,
                    button.role === "secondary" && styles.modalSecondaryButton,
                    button.role === "danger" && styles.modalDangerButton,
                  ]}
                  onPress={button.action || closeModal}
                >
                  <Text
                    style={[
                      styles.modalButtonText,
                      button.role === "secondary" && styles.modalSecondaryButtonText,
                    ]}
                  >
                    {button.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
};

export default BVNVerification;

const styles = StyleSheet.create({
  keyboardRoot: { flex: 1, backgroundColor: "#f8fafc" },
  screen: { flex: 1 },
  content: { padding: 10, gap: 10, paddingBottom: 24 , paddingTop:40},
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    padding: 10,
  },
  headerIcon: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#eef2f6",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 6,
  },
  headerText: { flex: 1 },
  title: { fontSize: 15, fontWeight: "800", color: "#2563eb" },
  subtitle: { fontSize: 11, color: "#64748b", marginTop: 1 },
  layout: { flexDirection: "column", gap: 10 },
  formCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 10,
    padding: 10,
    gap: 12,
  },
  fieldGroup: { gap: 6 },
  stepRow: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" },
  stepBadge: {
    width: 18,
    height: 18,
    borderRadius: 4,
    backgroundColor: "#0f172a",
    alignItems: "center",
    justifyContent: "center",
  },
  stepBadgeText: { fontSize: 10, fontWeight: "800", color: "#ffffff" },
  label: { fontSize: 12, fontWeight: "700", color: "#1e293b", flexShrink: 1 },
  selectedTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#bfdbfe",
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: "auto",
  },
  selectedTagText: { fontSize: 9, fontWeight: "700", color: "#1d4ed8", textTransform: "uppercase" },
  confirmedTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#dcfce7",
    borderWidth: 1,
    borderColor: "#bbf7d0",
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: "auto",
  },
  confirmedTagText: { fontSize: 9, fontWeight: "700", color: "#166534", textTransform: "uppercase" },
  dropdown: {
    minHeight: 42,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 9,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 6,
  },
  dropdownFocused: { borderColor: "#2563eb", backgroundColor: "#ffffff" },
  dropdownText: { fontSize: 13, color: "#0f172a", flex: 1 },
  placeholder: { color: "#64748b" },
  dropdownOptions: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 6,
    backgroundColor: "#ffffff",
    overflow: "hidden",
  },
  dropdownOption: {
    minHeight: 42,
    paddingHorizontal: 10,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  dropdownOptionText: { fontSize: 13, color: "#0f172a" },
  costText: { fontSize: 11, fontWeight: "700", color: "#2563eb" },
  previewContainer: {
    marginTop: 6,
    gap: 5,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    padding: 8,
    borderRadius: 6,
  },
  previewLabel: { fontSize: 10, fontWeight: "700", color: "#64748b", textTransform: "uppercase" },
  previewImage: {
    width: "100%",
    height: 120,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    backgroundColor: "#ffffff",
  },
  lengthIndicator: { fontSize: 10, fontWeight: "600", color: "#94a3b8", marginLeft: "auto" },
  lengthIndicatorActive: { color: "#16a34a" },
  textInput: {
    width: "100%",
    paddingHorizontal: 10,
    paddingVertical: Platform.OS === "ios" ? 11 : 9,
    fontSize: 13,
    color: "#0f172a",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 6,
    backgroundColor: "#ffffff",
  },
  privacyNotice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 7,
    marginTop: 2,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    padding: 8,
    borderRadius: 6,
  },
  privacyText: { flex: 1, fontSize: 11, lineHeight: 15, color: "#64748b" },
  consentBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 10,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 6,
  },
  checkbox: {
    width: 18,
    height: 18,
    marginTop: 1,
    borderWidth: 1,
    borderColor: "#94a3b8",
    borderRadius: 3,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffffff",
  },
  checkboxChecked: { backgroundColor: "#2563eb", borderColor: "#2563eb" },
  consentText: { flex: 1, fontSize: 11, lineHeight: 15, color: "#334155", fontWeight: "500" },
  submitButton: {
    minHeight: 42,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#2563eb",
    borderRadius: 6,
    padding: 10,
  },
  submitButtonDisabled: { backgroundColor: "#94a3b8" },
  submitButtonText: { fontSize: 13, fontWeight: "700", color: "#ffffff", textAlign: "center" },
  loadingRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  securityRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    paddingTop: 10,
  },
  securityItem: { flexDirection: "row", alignItems: "center", gap: 4, flexShrink: 1 },
  securityText: { fontSize: 9, fontWeight: "600", color: "#94a3b8", textTransform: "uppercase" },
  sidePanel: { gap: 10 },
  walletCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 10,
    padding: 10,
  },
  walletLabelRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  walletLabel: { fontSize: 10, fontWeight: "600", color: "#64748b" },
  walletBalance: { fontSize: 18, fontWeight: "800", color: "#0f172a", marginTop: 4 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.45)",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#ffffff",
    borderRadius: 14,
    padding: 20,
    alignItems: "center",
  },
  modalIconCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  modalTitle: { fontSize: 18, fontWeight: "800", color: "#0f172a", textAlign: "center" },
  modalMessage: { fontSize: 14, lineHeight: 20, color: "#64748b", textAlign: "center", marginTop: 8 },
  modalButtons: { flexDirection: "row", justifyContent: "center", gap: 10, flexWrap: "wrap", marginTop: 18, width: "100%" },
  modalButton: {
    minHeight: 40,
    minWidth: 110,
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 7,
    backgroundColor: "#2563eb",
  },
  modalSecondaryButton: { backgroundColor: "#e2e8f0" },
  modalDangerButton: { backgroundColor: "#dc2626" },
  modalButtonText: { fontSize: 13, fontWeight: "700", color: "#ffffff" },
  modalSecondaryButtonText: { color: "#334155" },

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
