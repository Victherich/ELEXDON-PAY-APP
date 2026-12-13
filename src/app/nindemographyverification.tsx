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

// Update these asset paths if your sample images are stored in a different folder.
const regularNinSample = require("../assets/images/regular_nin_sample.png");
const standardNinSample = require("../assets/images/standard_nin_sample.png");
const premiumNinSample = require("../assets/images/premium_nin_sample.png");

type SlipType = "nin_regular" | "nin_standard" | "nin_premium" | "";
type FormData = {
  firstname: string;
  lastname: string;
  gender: "male" | "female" | "";
  dob: string;
};
type ModalButton = {
  label: string;
  role?: "primary" | "secondary" | "danger";
  action?: () => void;
};
type AppModalState = {
  visible: boolean;
  icon: string;
  iconColor: string;
  title: string;
  message: string;
  buttons: ModalButton[];
};

const initialForm: FormData = {
  firstname: "",
  lastname: "",
  gender: "",
  dob: "",
};

const NINDemographyVerification = () => {
  const router = useRouter();
  const { api_url, user, fetchUserProfileById, prices, setLatestTransaction } = useApp();

  const [slipType, setSlipType] = useState<SlipType>("");
  const [formData, setFormData] = useState<FormData>(initialForm);
  const [confirmedConsent, setConfirmedConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [returnedResult, setReturnedResult] = useState<any>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [genderDropdownOpen, setGenderDropdownOpen] = useState(false);
  const [appModal, setAppModal] = useState<AppModalState>({
    visible: false,
    icon: "alert-circle",
    iconColor: "#dc2626",
    title: "",
    message: "",
    buttons: [{ label: "OK", role: "primary" }],
  });

  const userWallet = user?.balance ? Number.parseFloat(String(user.balance)) : 0;

  const regularPriceItem = prices?.find((item: any) => String(item.id) === "10");
  const standardPriceItem = prices?.find((item: any) => String(item.id) === "11");
  const premiumPriceItem = prices?.find((item: any) => String(item.id) === "12");

  const priceMap: Record<string, number | null> = {
    nin_regular: regularPriceItem ? Number(regularPriceItem.price) : null,
    nin_standard: standardPriceItem ? Number(standardPriceItem.price) : null,
    nin_premium: premiumPriceItem ? Number(premiumPriceItem.price) : null,
  };

  const serviceFee = Number(priceMap[slipType] || 0);

  const selectedSlip = useMemo(() => {
    const options = [
      { value: "nin_regular" as SlipType, label: "NIN Regular clip", image: regularNinSample },
      { value: "nin_standard" as SlipType, label: "NIN Standard slip", image: standardNinSample },
      { value: "nin_premium" as SlipType, label: "NIN Premium card", image: premiumNinSample },
    ];
    return options.find((item) => item.value === slipType);
  }, [slipType]);

  const showAppModal = (
    title: string,
    message: string,
    icon: string = "alert-circle",
    iconColor: string = "#dc2626",
    buttons: ModalButton[] = [{ label: "OK", role: "primary" }],
  ) => {
    setAppModal({ visible: true, title, message, icon, iconColor, buttons });
  };

  const closeModalAndRun = (action?: () => void) => {
    setAppModal((prev) => ({ ...prev, visible: false }));
    if (action) action();
  };

  const updateFormField = (name: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleVerificationPipeline = async () => {
    if (!slipType) {
      showAppModal("Missing Selection", "Please select a slip type to continue.");
      return;
    }
    if (!formData.firstname.trim() || !formData.lastname.trim()) {
      showAppModal("Missing Names", "Please enter both the first name and last name.");
      return;
    }
    if (!formData.gender) {
      showAppModal("Select Gender", "Please select a gender.");
      return;
    }
    if (!formData.dob.trim()) {
      showAppModal("Missing Date of Birth", "Please select the correct date of birth.");
      return;
    }
    if (!confirmedConsent) {
      showAppModal(
        "Consent Required",
        "Please check the box to confirm you have permission to search this person's details.",
        "warning",
        "#d97706",
      );
      return;
    }
    if (userWallet < serviceFee) {
      showAppModal(
        "Insufficient Balance",
        `Your wallet balance (₦${userWallet.toLocaleString(undefined, {
          minimumFractionDigits: 2,
        })}) is too low to run this search.`,
        "wallet",
        "#dc2626",
      );
      return;
    }

    showAppModal(
      "Confirm Payment",
      `You will be charged ₦${serviceFee.toFixed(
        2,
      )} from your wallet to run this search. Do you want to proceed?`,
      "help-circle",
      "#2563eb",
      [
        { label: "Cancel", role: "secondary" },
        {
          label: "Yes, Verify Now",
          role: "primary",
          action: () => {
            void executeVerification();
          },
        },
      ],
    );
  };

  const executeVerification = async () => {
    setLoading(true);
    setReturnedResult(null);

    try {
      const baseUrl = String(api_url || "").replace(/\/+$/, "");
      const response = await fetch(`${baseUrl}/verify_nin_demography.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstname: formData.firstname,
          lastname: formData.lastname,
          gender: formData.gender,
          dob: formData.dob,
          consent: confirmedConsent,
          userId: user?.id,
          cost: serviceFee,
          slip: slipType,
        }),
      });

      const data = await response.json();
      console.log(data);

      if (response.ok && data.success) {
        setReturnedResult(data.profile);
        await AsyncStorage.setItem("last_nin_verification", JSON.stringify(data));
   await fetchLatestTxAndNavigate(user?.id)

        showAppModal(
          "Verification Successful",
          "You can now DOWNLOAD your slip.",
          "checkmark-circle",
          "#16a34a",
          [
            {
              label: "OK",
              role: "primary",
              action: () => {
                router.push("/nin-verification-success" as any);
              },
            },
          ],
        );

        if (typeof fetchUserProfileById === "function") {
          await fetchUserProfileById();
        }

        setFormData(initialForm);
        setConfirmedConsent(false);
        setSlipType("");
      } else {
        showAppModal(
          "Verification Failed",
          data.error || "Could not find details matching these parameters.",
          "close-circle",
          "#dc2626",
        );
      }
    } catch (error) {
      showAppModal(
        "Connection Error",
        "Could not connect to the server. Please check your internet connection.",
        "cloud-offline",
        "#dc2626",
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
  
    router.push('/nin-verification-success' as any);
  };
  
  
  // useEffect(()=>{
  //   fetchLatestTxAndNavigate(user?.id)
  // },[])
  


  const formatMoney = (amount: number) =>
    amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });


  const handleBackToHome = () => {
  router.replace("/(tabs)/home");
};


  return (
    <KeyboardAvoidingView
      style={styles.keyboardContainer}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.screenContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerCard}>
          <View style={styles.headerIconBox}>
            <Ionicons name="card-outline" size={18} color="#0f172a" />
          </View>
          <View style={styles.headerTextBlock}>
            <Text style={styles.mainTitle}>NIN Demography Search</Text>
            <Text style={styles.subTitle}>
              Lookup identification parameters using official first names, surnames, and dates of birth
            </Text>
          </View>
        </View>

        <View style={styles.columns}>
          <View style={styles.formCard}>
            {/* STEP 1 */}
            <View style={styles.inputGroup}>
              <View style={styles.stepRow}>
                <View style={styles.stepBadge}><Text style={styles.stepBadgeText}>01</Text></View>
                <Text style={styles.fieldLabel}>Select Slip Output Type</Text>
                {slipType ? (
                  <View style={styles.selectedTag}>
                    <Ionicons name="checkmark-circle" size={12} color="#1d4ed8" />
                    <Text style={styles.selectedTagText}>Selected</Text>
                  </View>
                ) : null}
              </View>

              <Pressable
                style={styles.dropdownButton}
                onPress={() => setDropdownOpen((open) => !open)}
                disabled={loading}
              >
                <Text style={[styles.dropdownText, !selectedSlip && styles.placeholderText]}>
                  {selectedSlip?.label || "-- Choose between traditional slip format or modern ID card design --"}
                </Text>
                <Ionicons name={dropdownOpen ? "chevron-up" : "chevron-down"} size={18} color="#64748b" />
              </Pressable>

              {dropdownOpen ? (
                <View style={styles.dropdownOptions}>
                  {[
                    { value: "nin_regular" as SlipType, label: "NIN Regular clip" },
                    { value: "nin_standard" as SlipType, label: "NIN Standard slip" },
                    { value: "nin_premium" as SlipType, label: "NIN Premium card" },
                  ].map((option) => (
                    <Pressable
                      key={option.value}
                      style={[styles.dropdownOption, slipType === option.value && styles.dropdownOptionActive]}
                      onPress={() => {
                        setSlipType(option.value);
                        setDropdownOpen(false);
                      }}
                    >
                      <Text style={[styles.dropdownOptionText, slipType === option.value && styles.dropdownOptionTextActive]}>
                        {option.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}

              <Text style={styles.costText}>Cost: ₦{serviceFee.toFixed(2)}</Text>

              {selectedSlip ? (
                <View style={styles.previewContainer}>
                  <Text style={styles.previewLabel}>Selected Slip Preview:</Text>
                  <Image source={selectedSlip.image} style={styles.previewImage} resizeMode="contain" />
                </View>
              ) : null}
            </View>

            {/* STEP 2 */}
            <View style={styles.inputGroup}>
              <View style={styles.stepRow}>
                <View style={styles.stepBadge}><Text style={styles.stepBadgeText}>02</Text></View>
                <Text style={styles.fieldLabel}>Demographic Profile Details</Text>
              </View>

              <View style={styles.demographicGrid}>
                <View style={styles.fieldWrapper}>
                  <Text style={styles.microLabel}>First Name (As written on ID)</Text>
                  <TextInput
                    style={styles.fieldInput}
                    placeholder="e.g. JOHN"
                    placeholderTextColor="#94a3b8"
                    value={formData.firstname}
                    onChangeText={(value) => updateFormField("firstname", value)}
                    autoCapitalize="characters"
                    editable={!loading}
                  />
                </View>

                <View style={styles.fieldWrapper}>
                  <Text style={styles.microLabel}>Last Name / Surname</Text>
                  <TextInput
                    style={styles.fieldInput}
                    placeholder="e.g. ADEBAYO"
                    placeholderTextColor="#94a3b8"
                    value={formData.lastname}
                    onChangeText={(value) => updateFormField("lastname", value)}
                    autoCapitalize="characters"
                    editable={!loading}
                  />
                </View>

                <View style={styles.fieldWrapper}>
                  <Text style={styles.microLabel}>Gender Attribute</Text>
                  <Pressable
                    style={styles.dropdownButton}
                    onPress={() => setGenderDropdownOpen((open) => !open)}
                    disabled={loading}
                  >
                    <Text style={[styles.dropdownText, !formData.gender && styles.placeholderText]}>
                      {formData.gender ? (formData.gender === "male" ? "Male" : "Female") : "-- Select --"}
                    </Text>
                    <Ionicons name={genderDropdownOpen ? "chevron-up" : "chevron-down"} size={18} color="#64748b" />
                  </Pressable>
                  {genderDropdownOpen ? (
                    <View style={styles.dropdownOptions}>
                      {(["male", "female"] as const).map((gender) => (
                        <Pressable
                          key={gender}
                          style={[styles.dropdownOption, formData.gender === gender && styles.dropdownOptionActive]}
                          onPress={() => {
                            updateFormField("gender", gender);
                            setGenderDropdownOpen(false);
                          }}
                        >
                          <Text style={[styles.dropdownOptionText, formData.gender === gender && styles.dropdownOptionTextActive]}>
                            {gender === "male" ? "Male" : "Female"}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  ) : null}
                </View>

                <View style={styles.fieldWrapper}>
                  <Text style={styles.microLabel}>Date of Birth (YYYY-MM-DD)</Text>
                  <TextInput
                    style={styles.fieldInput}
                    placeholder="e.g. 1990-05-24"
                    placeholderTextColor="#94a3b8"
                    value={formData.dob}
                    onChangeText={(value) => updateFormField("dob", value)}
                    keyboardType="numbers-and-punctuation"
                    maxLength={10}
                    editable={!loading}
                  />
                </View>
              </View>

              <View style={styles.privacyNotice}>
                <Ionicons name="lock-closed-outline" size={13} color="#64748b" />
                <Text style={styles.privacyText}>
                  Privacy Notice: Verification parameter details process encrypted. System core drops parameters from database volatile memory nodes straight after resolution.
                </Text>
              </View>
            </View>

            {/* STEP 3 */}
            <View style={styles.inputGroup}>
              <View style={styles.stepRow}>
                <View style={styles.stepBadge}><Text style={styles.stepBadgeText}>03</Text></View>
                <Text style={styles.fieldLabel}>Confirmation Consent</Text>
                {confirmedConsent ? (
                  <View style={[styles.selectedTag, styles.confirmedTag]}>
                    <Ionicons name="checkmark-circle" size={12} color="#166534" />
                    <Text style={[styles.selectedTagText, styles.confirmedTagText]}>Confirmed</Text>
                  </View>
                ) : null}
              </View>

              <Pressable
                style={styles.consentRow}
                onPress={() => setConfirmedConsent((value) => !value)}
                disabled={loading}
              >
                <View style={[styles.checkbox, confirmedConsent && styles.checkboxChecked]}>
                  {confirmedConsent ? <Ionicons name="checkmark" size={14} color="#ffffff" /> : null}
                </View>
                <Text style={styles.consentText}>
                  I confirm that I have obtained explicit, clear consent from the legal identity owner to perform this lookup check.
                </Text>
              </Pressable>
            </View>

            <Pressable
              style={[styles.executeButton, loading && styles.executeButtonDisabled]}
              onPress={handleVerificationPipeline}
              disabled={loading}
            >
              {loading ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator color="#ffffff" size="small" />
                  <Text style={styles.executeButtonText}>Searching directories, please wait...</Text>
                </View>
              ) : (
                <Text style={styles.executeButtonText}>Execute Demography Search</Text>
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
                <Ionicons name="finger-print" size={12} color="#94a3b8" />
                <Text style={styles.securityText}>Secure Encryption</Text>
              </View>
              <View style={styles.securityItem}>
                <Ionicons name="time-outline" size={12} color="#94a3b8" />
                <Text style={styles.securityText}>Instant Output</Text>
              </View>
              <View style={styles.securityItem}>
                <Ionicons name="person-circle-outline" size={12} color="#94a3b8" />
                <Text style={styles.securityText}>Compliant Process</Text>
              </View>
            </View>
          </View>

          {/* SIDE PANEL / WALLET */}
          <View style={styles.rightPanel}>
            <View style={styles.walletCard}>
              <View style={styles.walletLabelRow}>
                <Ionicons name="wallet-outline" size={14} color="#64748b" />
                <Text style={styles.walletLabel}>Balance Available</Text>
              </View>
              <Text style={styles.walletAmount}>
                ₦{user?.balance ? formatMoney(Number.parseFloat(String(user.balance))) : "0.00"}
              </Text>
            </View>

            {/* The returned-profile preview and empty-state section were commented out
                in the supplied web page, so they remain hidden here as well. */}
          </View>
        </View>
      </ScrollView>

      {/* Cross-platform custom modal for validation, confirmation and API feedback */}
      <Modal
        visible={appModal.visible}
        transparent
        animationType="fade"
        onRequestClose={() => closeModalAndRun()}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={[styles.modalIconCircle, { backgroundColor: `${appModal.iconColor}18` }]}>
              <Ionicons name={appModal.icon as any} size={30} color={appModal.iconColor} />
            </View>
            <Text style={styles.modalTitle}>{appModal.title}</Text>
            <Text style={styles.modalMessage}>{appModal.message}</Text>
            <View style={styles.modalButtonsRow}>
              {appModal.buttons.map((button, index) => (
                <Pressable
                  key={`${button.label}-${index}`}
                  style={[
                    styles.modalButton,
                    button.role === "secondary" && styles.modalButtonSecondary,
                    button.role === "danger" && styles.modalButtonDanger,
                    appModal.buttons.length === 1 && styles.modalButtonFull,
                  ]}
                  onPress={() => closeModalAndRun(button.action)}
                >
                  <Text
                    style={[
                      styles.modalButtonText,
                      button.role === "secondary" && styles.modalButtonSecondaryText,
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

export default NINDemographyVerification;

const styles = StyleSheet.create({
  keyboardContainer: { flex: 1, backgroundColor: "#f8fafc" },
  screen: { flex: 1 },
  screenContent: { padding: 10, gap: 10, paddingBottom: 24, paddingTop:40 },
  headerCard: {
    flexDirection: "row", alignItems: "center", gap: 10,
    backgroundColor: "#f8fafc", borderWidth: 1, borderColor: "#e2e8f0",
    borderRadius: 8, padding: 10,
  },
  headerIconBox: {
    width: 32, height: 32, backgroundColor: "#eef2f6",
    borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 6,
    alignItems: "center", justifyContent: "center",
  },
  headerTextBlock: { flex: 1 },
  mainTitle: { fontSize: 15, fontWeight: "800", color: "#2563eb" },
  subTitle: { fontSize: 11, color: "#64748b", marginTop: 2 },
  columns: { flexDirection: "column", gap: 10 },
  formCard: {
    backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#e2e8f0",
    borderRadius: 10, padding: 10, gap: 10,
  },
  inputGroup: { flexDirection: "column", gap: 6 },
  stepRow: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" },
  stepBadge: {
    backgroundColor: "#0f172a", width: 18, height: 18, borderRadius: 4,
    alignItems: "center", justifyContent: "center",
  },
  stepBadgeText: { fontSize: 10, fontWeight: "800", color: "#ffffff" },
  fieldLabel: { fontSize: 12, fontWeight: "700", color: "#1e293b", flexShrink: 1 },
  selectedTag: {
    flexDirection: "row", alignItems: "center", gap: 4,
    backgroundColor: "#eff6ff", borderWidth: 1, borderColor: "#bfdbfe",
    paddingVertical: 2, paddingHorizontal: 6, borderRadius: 4,
  },
  selectedTagText: { fontSize: 9, fontWeight: "700", color: "#1d4ed8", textTransform: "uppercase" },
  confirmedTag: { backgroundColor: "#dcfce7", borderColor: "#bbf7d0" },
  confirmedTagText: { color: "#166534" },
  dropdownButton: {
    minHeight: 40, paddingVertical: 10, paddingHorizontal: 10,
    borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 6,
    backgroundColor: "#f8fafc", flexDirection: "row", alignItems: "center", gap: 8,
  },
  dropdownText: { fontSize: 13, color: "#0f172a", flex: 1 },
  placeholderText: { color: "#64748b" },
  dropdownOptions: {
    borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 6,
    backgroundColor: "#ffffff", overflow: "hidden",
  },
  dropdownOption: { paddingVertical: 11, paddingHorizontal: 10, borderBottomWidth: 1, borderBottomColor: "#f1f5f9" },
  dropdownOptionActive: { backgroundColor: "#eff6ff" },
  dropdownOptionText: { fontSize: 13, color: "#334155" },
  dropdownOptionTextActive: { color: "#1d4ed8", fontWeight: "700" },
  costText: { fontSize: 11, fontWeight: "700", color: "#2563eb" },
  previewContainer: {
    flexDirection: "column", gap: 4, marginTop: 6,
    backgroundColor: "#f8fafc", borderWidth: 1, borderColor: "#e2e8f0",
    padding: 8, borderRadius: 6,
  },
  previewLabel: { fontSize: 10, fontWeight: "700", color: "#64748b", textTransform: "uppercase" },
  previewImage: { width: "100%", height: 120, borderRadius: 4, borderWidth: 1, borderColor: "#cbd5e1" },
  demographicGrid: { flexDirection: "column", gap: 8, backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#f1f5f9", paddingVertical: 4 },
  fieldWrapper: { width: "100%" },
  microLabel: { fontSize: 10, fontWeight: "600", color: "#64748b", marginBottom: 3 },
  fieldInput: {
    width: "100%", paddingVertical: 10, paddingHorizontal: 10, fontSize: 13,
    borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 6,
    backgroundColor: "#f8fafc", color: "#0f172a",
  },
  privacyNotice: {
    flexDirection: "row", alignItems: "flex-start", gap: 6,
    marginTop: 6, backgroundColor: "#f8fafc", borderWidth: 1,
    borderColor: "#e2e8f0", padding: 8, borderRadius: 6,
  },
  privacyText: { flex: 1, fontSize: 11, lineHeight: 15, color: "#64748b" },
  consentRow: {
    flexDirection: "row", alignItems: "flex-start", gap: 8,
    padding: 10, backgroundColor: "#f8fafc", borderWidth: 1,
    borderColor: "#e2e8f0", borderRadius: 6,
  },
  checkbox: {
    width: 18, height: 18, borderRadius: 3, marginTop: 1,
    borderWidth: 1.5, borderColor: "#94a3b8", backgroundColor: "#ffffff",
    alignItems: "center", justifyContent: "center",
  },
  checkboxChecked: { backgroundColor: "#2563eb", borderColor: "#2563eb" },
  consentText: { flex: 1, fontSize: 11, lineHeight: 15, color: "#334155", fontWeight: "500" },
  executeButton: {
    width: "100%", backgroundColor: "#2563eb", borderRadius: 6,
    paddingVertical: 10, paddingHorizontal: 10, alignItems: "center", justifyContent: "center",
  },
  executeButtonDisabled: { backgroundColor: "#94a3b8" },
  executeButtonText: { color: "#ffffff", fontSize: 13, fontWeight: "700", textAlign: "center" },
  loadingRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  securityRow: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    gap: 10, borderTopWidth: 1, borderTopColor: "#e2e8f0", paddingTop: 10,
  },
  securityItem: { flexDirection: "row", alignItems: "center", gap: 4, flexShrink: 1 },
  securityText: { fontSize: 10, fontWeight: "600", color: "#94a3b8", textTransform: "uppercase" },
  rightPanel: { flexDirection: "column", gap: 10 },
  walletCard: { backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#e2e8f0", borderRadius: 10, padding: 10 },
  walletLabelRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  walletLabel: { fontSize: 10, color: "#64748b", fontWeight: "600" },
  walletAmount: { fontSize: 18, fontWeight: "800", color: "#0f172a", marginTop: 4 },
  emptyState: {
    backgroundColor: "#f8fafc", borderWidth: 1, borderStyle: "dashed",
    borderColor: "#cbd5e1", borderRadius: 10, padding: 20,
    alignItems: "center", justifyContent: "center", textAlign: "center",
  },
  emptyStateTitle: { fontSize: 12, fontWeight: "700", color: "#475569", textTransform: "uppercase", marginTop: 6 },
  emptyStateText: { fontSize: 11, lineHeight: 15, color: "#64748b", marginTop: 4, maxWidth: 250, textAlign: "center" },
  modalOverlay: {
    flex: 1, backgroundColor: "rgba(15,23,42,0.55)",
    alignItems: "center", justifyContent: "center", padding: 20,
  },
  modalCard: {
    width: "100%", maxWidth: 420, backgroundColor: "#ffffff",
    borderRadius: 16, padding: 22, alignItems: "center",
  },
  modalIconCircle: {
    width: 58, height: 58, borderRadius: 29,
    alignItems: "center", justifyContent: "center", marginBottom: 14,
  },
  modalTitle: { fontSize: 18, fontWeight: "800", color: "#0f172a", textAlign: "center" },
  modalMessage: { fontSize: 14, lineHeight: 20, color: "#475569", textAlign: "center", marginTop: 8 },
  modalButtonsRow: { flexDirection: "row", justifyContent: "center", gap: 10, width: "100%", marginTop: 20 },
  modalButton: {
    flex: 1, backgroundColor: "#2563eb", borderRadius: 9,
    minHeight: 44, alignItems: "center", justifyContent: "center", paddingHorizontal: 10,
  },
  modalButtonFull: { flex: 1 },
  modalButtonSecondary: { backgroundColor: "#e2e8f0" },
  modalButtonDanger: { backgroundColor: "#dc2626" },
  modalButtonText: { fontSize: 13, fontWeight: "700", color: "#ffffff", textAlign: "center" },
  modalButtonSecondaryText: { color: "#334155" },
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
