
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Pressable,
  SafeAreaView,
  Modal,
  ActivityIndicator,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import { useApp } from "@/context/AppContext";

const CURRENT_COMPLETED_YEAR = 2025;
const MAX_FILE_SIZE = 25 * 1024 * 1024;

type SelectedDocument = DocumentPicker.DocumentPickerAsset;

type AlertType = "success" | "error" | "warning" | "info" | "confirm" | "loading";

type CustomAlertState = {
  visible: boolean;
  title: string;
  message: string;
  type: AlertType;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
};

const BusinessNameAnnualReturnsForm = ({
  userWalletBalance,
  onFilingSuccess,
}: {
  userWalletBalance?: number;
  onFilingSuccess?: () => void;
}) => {
  const router = useRouter();

  const {
    user,
    fetchUserProfileById,
    api_url,
    prices,
  } = useApp();

  // Form states
  const [businessName, setBusinessName] = useState("");
  const [bnNumber, setBnNumber] = useState("");
  const [nin, setNin] = useState("");
  const [startingYear, setStartingYear] = useState("");

  // Document state
  const [mergedDocument, setMergedDocument] =
    useState<SelectedDocument | null>(null);

  // Checkbox states
  const [infoConfirmed, setInfoConfirmed] = useState(false);
  const [walletAuthorized, setWalletAuthorized] = useState(false);

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Custom alert state
  const [customAlert, setCustomAlert] = useState<CustomAlertState>({
    visible: false,
    title: "",
    message: "",
    type: "info",
  });

  // Price items from AppContext
  const businessNamePriceItem = prices.find(
    (p: any) => p.id === "21"
  );

  const businessNamePenaltyPriceItem = prices.find(
    (p: any) => p.id === "22"
  );

  const BASE_PRICE_PER_YEAR = Number(
    businessNamePriceItem?.price || 0
  );

  const PENALTY_PER_YEAR = Number(
    businessNamePenaltyPriceItem?.price || 0
  );

  // Pricing states
  const [pricing, setPricing] = useState({
    totalYears: 0,
    baseTotal: 0,
    penaltyTotal: 0,
    grandTotal: 0,
  });

  // Generate years from 2025 to 2000
  const yearOptions = [];

  for (let year = CURRENT_COMPLETED_YEAR; year >= 2000; year--) {
    yearOptions.push(year);
  }

  // Calculate prices automatically when starting year changes
  useEffect(() => {
    if (!startingYear) {
      setPricing({
        totalYears: 0,
        baseTotal: 0,
        penaltyTotal: 0,
        grandTotal: 0,
      });
      return;
    }

    const start = parseInt(startingYear, 10);

    const totalYears =
      CURRENT_COMPLETED_YEAR - start + 1;

    const penaltyYears =
      totalYears > 1 ? totalYears - 1 : 0;

    const baseTotal =
      totalYears * BASE_PRICE_PER_YEAR;

    const penaltyTotal =
      penaltyYears * PENALTY_PER_YEAR;

    const grandTotal =
      baseTotal + penaltyTotal;

    setPricing({
      totalYears,
      baseTotal,
      penaltyTotal,
      grandTotal,
    });
  }, [
    startingYear,
    BASE_PRICE_PER_YEAR,
    PENALTY_PER_YEAR,
  ]);

  // Format currency
  const formatPrice = (amount: number) => {
    return Number(amount || 0).toLocaleString("en-NG");
  };

  // Custom modal helpers
  const showCustomAlert = (
    title: string,
    message: string,
    type: AlertType = "info",
    options?: {
      confirmText?: string;
      cancelText?: string;
      onConfirm?: () => void;
      onCancel?: () => void;
    }
  ) => {
    setCustomAlert({
      visible: true,
      title,
      message,
      type,
      confirmText: options?.confirmText,
      cancelText: options?.cancelText,
      onConfirm: options?.onConfirm,
      onCancel: options?.onCancel,
    });
  };

  const closeCustomAlert = () => {
    setCustomAlert((prev) => ({
      ...prev,
      visible: false,
    }));
  };

  const handleAlertConfirm = () => {
    const callback = customAlert.onConfirm;
    closeCustomAlert();

    if (callback) {
      callback();
    }
  };

  const handleAlertCancel = () => {
    const callback = customAlert.onCancel;
    closeCustomAlert();

    if (callback) {
      callback();
    }
  };

  // Select PDF document
  const handleFileChange = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (result.canceled) {
        return;
      }

      const file = result.assets[0];

      if (!file) {
        return;
      }

      // Strict PDF validation
      const fileName = file.name || "";
      const mimeType = file.mimeType || "";

      const isPdf =
        mimeType === "application/pdf" ||
        fileName.toLowerCase().endsWith(".pdf");

      if (!isPdf) {
        setMergedDocument(null);

        showCustomAlert(
          "Invalid File Format",
          "Please upload your merged documents as a single PDF file.",
          "error"
        );

        return;
      }

      // 25MB size validation
      if (
        typeof file.size === "number" &&
        file.size > MAX_FILE_SIZE
      ) {
        setMergedDocument(null);

        showCustomAlert(
          "File Too Large",
          "The selected PDF file exceeds the 25MB maximum size limit.",
          "error"
        );

        return;
      }

      setMergedDocument(file);
    } catch (error) {
      console.error("Document picker error:", error);

      showCustomAlert(
        "Document Selection Error",
        "Unable to select the document. Please try again.",
        "error"
      );
    }
  };

  // Validate form before submission
  const validateForm = () => {
    if (!businessName.trim() || !bnNumber.trim()) {
      showCustomAlert(
        "Missing Details",
        "Please fill in the Business Name and RC/BN Number.",
        "error"
      );

      return false;
    }

    if (nin.length !== 11 || !/^\d+$/.test(nin)) {
      showCustomAlert(
        "Invalid NIN",
        "The NIN must be exactly 11 numeric digits.",
        "error"
      );

      return false;
    }

    if (!startingYear) {
      showCustomAlert(
        "Select Year",
        "Please choose a starting year for the filing.",
        "error"
      );

      return false;
    }

    if (!mergedDocument) {
      showCustomAlert(
        "Missing Documents",
        "Please merge your CAC Certificate and NIN Slip into one PDF and upload it.",
        "error"
      );

      return false;
    }

    if (!infoConfirmed || !walletAuthorized) {
      showCustomAlert(
        "Confirmation Required",
        "Please review and check both agreement boxes below.",
        "warning"
      );

      return false;
    }

    if (!user?.id) {
      showCustomAlert(
        "User Not Found",
        "Your user account could not be identified. Please log in again.",
        "error"
      );

      return false;
    }

    if (pricing.grandTotal <= 0) {
      showCustomAlert(
        "Invalid Amount",
        "The filing amount is invalid. Please ensure the prices have loaded correctly.",
        "error"
      );

      return false;
    }

    return true;
  };

  // Confirm payment and submit
  const handleSubmit = () => {
    if (isSubmitting) {
      return;
    }

    if (!validateForm()) {
      return;
    }

    showCustomAlert(
      "Confirm Filing Payment",
      `You will be charged ₦${formatPrice(
        pricing.grandTotal
      )}.00 from your wallet to file for ${
        pricing.totalYears
      } year(s). Do you want to submit?`,
      "confirm",
      {
        confirmText: "Yes, Pay & Submit",
        cancelText: "Cancel",
        onConfirm: () => {
          uploadApplication();
        },
      }
    );
  };

  // Upload application to backend
  const uploadApplication = async () => {
    if (!mergedDocument || !user?.id) {
      showCustomAlert(
        "Missing Information",
        "Your user account or selected PDF document is missing.",
        "error"
      );

      return;
    }

    setIsSubmitting(true);

    // Show processing modal
    showCustomAlert(
      "Processing Order...",
      "Uploading merged document packet and recording filing data. Please wait.",
      "loading"
    );

    try {
      const apiUrl = `${api_url.replace(/\/+$/, "")}/file_business_name_annual_return.php`;

      const payload = new FormData();

      // Form fields matching the PHP backend
      payload.append("userId", String(user.id));
      payload.append("businessName", businessName.trim());
      payload.append("bnNumber", bnNumber.trim());
      payload.append("nin", nin);
      payload.append("startingYear", startingYear);

      // PDF upload handling
      if (Platform.OS === "web") {
        let webFile: any = (mergedDocument as any).file;

        // On Expo Web, retrieve the Blob if the asset doesn't expose File
        if (!webFile) {
          const fileResponse = await fetch(mergedDocument.uri);
          webFile = await fileResponse.blob();
        }

        payload.append(
          "merged_document",
          webFile,
          mergedDocument.name || "merged_document.pdf"
        );
      } else {
        // Android / iOS multipart file descriptor
        payload.append(
          "merged_document",
          {
            uri: mergedDocument.uri,
            name: mergedDocument.name || "merged_document.pdf",
            type: mergedDocument.mimeType || "application/pdf",
          } as any
        );
      }

      // Debug logs
      console.log("========== ANNUAL RETURNS FORM DATA ==========");
      console.log("userId:", user.id);
      console.log("businessName:", businessName.trim());
      console.log("bnNumber:", bnNumber.trim());
      console.log("nin:", nin);
      console.log("startingYear:", startingYear);
      console.log("grandTotal:", pricing.grandTotal);
      console.log("merged_document:", mergedDocument);
      console.log("Platform:", Platform.OS);
      console.log("==============================================");

      const response = await fetch(apiUrl, {
        method: "POST",
        body: payload,
      });

      const responseText = await response.text();

      console.log("ANNUAL RETURNS HTTP STATUS:", response.status);
      console.log("ANNUAL RETURNS RAW RESPONSE:", responseText);

      let data: any;

      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error(
          "The server returned an invalid response. Please try again."
        );
      }

      if (!response.ok) {
        throw new Error(
          data?.error ||
            `Server returned status code: ${response.status}`
        );
      }

      if (data.success) {
        setIsSubmitting(false);

        showCustomAlert(
          "Filing Order Logged",
          data.message ||
            "Your business name annual returns order was successfully submitted. You can check the progress in your service history.",
          "success",
          {
            confirmText: "Continue",
            onConfirm: async () => {
              try {
                await fetchUserProfileById(user.id);
              } catch (error) {
                console.error("Profile refresh error:", error);
              }

              if (onFilingSuccess) {
                onFilingSuccess();
              }

              router.replace(
                "/cacreturns" as any
              );
            },
          }
        );
      } else {
        setIsSubmitting(false);

        showCustomAlert(
          "Submission Failed",
          data.error ||
            "The system could not process your returns application.",
          "error"
        );
      }
    } catch (error: any) {
      console.error(
        "Filing request execution failure:",
        error
      );

      setIsSubmitting(false);

      showCustomAlert(
        "Network Error",
        error.message ||
          "Could not connect to the processing server. Please verify your connection and try again.",
        "error"
      );
    }
  };

  // Back to Annual Returns selection
  const handleBack = () => {
    router.replace(
      "/cacreturns" as any
    );
  };

  // Modal icon and colors
  const getAlertIcon = () => {
    switch (customAlert.type) {
      case "success":
        return "checkmark-circle";
      case "error":
        return "close-circle";
      case "warning":
        return "warning";
      case "confirm":
        return "help-circle";
      case "loading":
        return "cloud-upload";
      default:
        return "information-circle";
    }
  };

  const getAlertColor = () => {
    switch (customAlert.type) {
      case "success":
        return "#16A34A";
      case "error":
        return "#DC2626";
      case "warning":
        return "#D97706";
      case "confirm":
        return "#2563EB";
      case "loading":
        return "#2563EB";
      default:
        return "#2563EB";
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.formContainer}>
          {/* Back Button */}
          <Pressable
            onPress={handleBack}
            style={styles.backButton}
          >
            <Ionicons
              name="arrow-back"
              size={18}
              color="#2563EB"
            />

            <Text style={styles.backButtonText}>
              Back to Select Return Type
            </Text>
          </Pressable>

          {/* Header */}
          <Text style={styles.formTitle}>
            Business Name Returns
          </Text>

          <Text style={styles.formSubtitle}>
            Filing application for sole proprietors and partnerships
          </Text>

          {/* Business Details */}
          <Text style={styles.sectionTitle}>
            Business Details
          </Text>

          <View style={styles.formGroup}>
            <Text style={styles.label}>
              Business / Company Name *
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Enter business name as registered with CAC"
              placeholderTextColor="#94A3B8"
              value={businessName}
              onChangeText={setBusinessName}
              autoCapitalize="words"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>
              RC / BN Number *
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Enter BN number or RC number"
              placeholderTextColor="#94A3B8"
              value={bnNumber}
              onChangeText={setBnNumber}
              autoCapitalize="characters"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>
              NIN (11 digits) *
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Enter the proprietor's 11-digit NIN"
              placeholderTextColor="#94A3B8"
              value={nin}
              onChangeText={(value) =>
                setNin(value.replace(/\D/g, "").slice(0, 11))
              }
              keyboardType="numeric"
              maxLength={11}
            />
          </View>

          {/* Starting Year */}
          <Text style={styles.sectionTitle}>
            Select Starting Year
          </Text>

          <View style={styles.formGroup}>
            <Text style={styles.label}>
              From which year do you want to start filing?
            </Text>

            <View style={styles.yearOptionsContainer}>
              {yearOptions.map((year) => (
                <Pressable
                  key={year}
                  onPress={() => setStartingYear(String(year))}
                  style={[
                    styles.yearOption,
                    startingYear === String(year) &&
                      styles.yearOptionSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.yearOptionText,
                      startingYear === String(year) &&
                        styles.yearOptionTextSelected,
                    ]}
                  >
                    {year}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.infoBox}>
              <Text style={styles.infoText}>
                <Text style={styles.infoBold}>
                  How it works:
                </Text>{" "}
                Select the earliest year you need to file. The
                system will automatically calculate all years
                from your selected year up to 2025 (last
                completed year).
              </Text>

              <Text style={[styles.infoText, { marginTop: 10 }]}>
                <Text style={styles.infoBold}>
                  Pricing:
                </Text>{" "}
                2025 (Base Year) costs base price only with no
                penalty. Earlier years add the base price plus
                a penalty fee per year.
              </Text>
            </View>
          </View>

          {/* Upload Documents */}
          <Text style={styles.sectionTitle}>
            Upload Documents
          </Text>

          <View style={[styles.formGroup, { marginBottom: 24 }]}>
            <Text style={styles.label}>
              Merged Documents (CAC Certificate & NIN Slip) *
            </Text>

            <Pressable
              onPress={handleFileChange}
              style={({ pressed }) => [
                styles.uploadBox,
                pressed && styles.uploadBoxPressed,
              ]}
            >
              <Ionicons
                name="cloud-upload-outline"
                size={38}
                color="#2563EB"
              />

              <Text style={styles.uploadText}>
                Click to upload merged documents
              </Text>

              <Text style={styles.uploadSubtext}>
                Please merge your CAC Certificate and NIN Slip
                together into a single file.
              </Text>

              <Text style={styles.uploadSubtext}>
                Accepts: PDF files only (Max 25MB)
              </Text>
            </Pressable>

            {mergedDocument && (
              <View style={styles.fileBadge}>
                <Ionicons
                  name="checkmark-circle"
                  size={18}
                  color="#16A34A"
                />

                <Text style={styles.fileBadgeText}>
                  {mergedDocument.name} (
                  {(
                    (mergedDocument.size || 0) /
                    (1024 * 1024)
                  ).toFixed(2)}{" "}
                  MB)
                </Text>

                <Pressable
                  onPress={() => setMergedDocument(null)}
                  style={styles.removeFileButton}
                >
                  <Ionicons
                    name="close-circle"
                    size={20}
                    color="#DC2626"
                  />
                </Pressable>
              </View>
            )}
          </View>

          {/* Price Breakdown */}
          <Text style={styles.sectionTitle}>
            Price Breakdown
          </Text>

          <View style={styles.formGroup}>
            {!startingYear ? (
              <View style={styles.priceBreakdownBox}>
                <Text style={styles.emptyPriceText}>
                  Select a starting year to see price breakdown
                </Text>
              </View>
            ) : (
              <View style={styles.priceBreakdownBox}>
                <View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>
                    Filing Interval:
                  </Text>

                  <Text style={styles.priceValue}>
                    {startingYear} — {CURRENT_COMPLETED_YEAR} (
                    {pricing.totalYears} Year
                    {pricing.totalYears > 1 ? "s" : ""})
                  </Text>
                </View>

                <View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>
                    Base Filing Fees (₦
                    {formatPrice(BASE_PRICE_PER_YEAR)} ×{" "}
                    {pricing.totalYears}):
                  </Text>

                  <Text style={styles.priceValue}>
                    ₦{formatPrice(pricing.baseTotal)}.00
                  </Text>
                </View>

                <View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>
                    Accumulated Penalties (₦
                    {formatPrice(PENALTY_PER_YEAR)} ×{" "}
                    {pricing.totalYears > 1
                      ? pricing.totalYears - 1
                      : 0}
                    ):
                  </Text>

                  <Text style={styles.priceValue}>
                    ₦{formatPrice(pricing.penaltyTotal)}.00
                  </Text>
                </View>

                <View style={styles.priceTotalRow}>
                  <Text style={styles.priceTotalLabel}>
                    Total Calculated Amount:
                  </Text>

                  <Text style={styles.priceTotalValue}>
                    ₦{formatPrice(pricing.grandTotal)}.00
                  </Text>
                </View>
              </View>
            )}
          </View>

          {/* Agreement Checkboxes */}
          <View style={styles.checkboxSection}>
            <Pressable
              onPress={() =>
                setInfoConfirmed((prev) => !prev)
              }
              style={styles.checkboxGroup}
            >
              <View
                style={[
                  styles.checkbox,
                  infoConfirmed && styles.checkboxChecked,
                ]}
              >
                {infoConfirmed && (
                  <Ionicons
                    name="checkmark"
                    size={16}
                    color="#FFFFFF"
                  />
                )}
              </View>

              <Text style={styles.checkboxLabel}>
                I confirm that all information provided is
                accurate and complete
              </Text>
            </Pressable>

            <Pressable
              onPress={() =>
                setWalletAuthorized((prev) => !prev)
              }
              style={styles.checkboxGroup}
            >
              <View
                style={[
                  styles.checkbox,
                  walletAuthorized && styles.checkboxChecked,
                ]}
              >
                {walletAuthorized && (
                  <Ionicons
                    name="checkmark"
                    size={16}
                    color="#FFFFFF"
                  />
                )}
              </View>

              <Text style={styles.checkboxLabel}>
                I authorize the deduction of the total amount
                from my wallet
              </Text>
            </Pressable>
          </View>

          {/* Submit Button */}
          <Pressable
            onPress={handleSubmit}
            disabled={
              isSubmitting ||
              !infoConfirmed ||
              !walletAuthorized ||
              !startingYear ||
              !mergedDocument
            }
            style={({ pressed }) => [
              styles.submitButton,
              (isSubmitting ||
                !infoConfirmed ||
                !walletAuthorized ||
                !startingYear ||
                !mergedDocument) &&
                styles.submitButtonDisabled,
              pressed &&
                !isSubmitting &&
                styles.submitButtonPressed,
            ]}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.submitButtonText}>
                Submit Application
              </Text>
            )}
          </Pressable>
        </View>
      </ScrollView>

      {/* Custom Alert Modal */}
      <Modal
        visible={customAlert.visible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => {
          if (customAlert.type !== "loading") {
            closeCustomAlert();
          }
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.alertContainer}>
            {customAlert.type === "loading" ? (
              <ActivityIndicator
                size="large"
                color="#2563EB"
                style={styles.alertLoading}
              />
            ) : (
              <Ionicons
                name={getAlertIcon() as any}
                size={54}
                color={getAlertColor()}
                style={styles.alertIcon}
              />
            )}

            <Text style={styles.alertTitle}>
              {customAlert.title}
            </Text>

            <Text style={styles.alertMessage}>
              {customAlert.message}
            </Text>

            {customAlert.type !== "loading" && (
              <View style={styles.alertButtons}>
                {customAlert.type === "confirm" && (
                  <Pressable
                    onPress={handleAlertCancel}
                    style={styles.alertCancelButton}
                  >
                    <Text style={styles.alertCancelText}>
                      {customAlert.cancelText || "Cancel"}
                    </Text>
                  </Pressable>
                )}

                <Pressable
                  onPress={handleAlertConfirm}
                  style={[
                    styles.alertConfirmButton,
                    { backgroundColor: getAlertColor() },
                  ]}
                >
                  <Text style={styles.alertConfirmText}>
                    {customAlert.confirmText || "OK"}
                  </Text>
                </Pressable>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default BusinessNameAnnualReturnsForm;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  scrollContent: {
    flexGrow: 1,
    paddingTop: 40,
    paddingBottom: 24,
  },

  formContainer: {
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    padding: 24,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    // borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 20,
  },

  // Back button
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 20,
    alignSelf: "flex-start",
  },

  backButtonText: {
    color: "#2563EB",
    fontSize: 14,
    fontWeight: "500",
  },

  // Header
  formTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },

  formSubtitle: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 24,
    lineHeight: 21,
  },

  // Section headings
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1F2937",
    marginTop: 24,
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    paddingBottom: 8,
  },

  // Form groups
  formGroup: {
    marginBottom: 16,
  },

  label: {
    fontSize: 14,
    fontWeight: "500",
    color: "#374151",
    marginBottom: 6,
  },

  input: {
    width: "100%",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    fontSize: 15,
    color: "#111827",
    backgroundColor: "#FFFFFF",
  },

  // Year selector
  yearOptionsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 4,
  },

  yearOption: {
    width: 64,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  yearOptionSelected: {
    borderColor: "#2563EB",
    backgroundColor: "#2563EB",
  },

  yearOptionText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#374151",
  },

  yearOptionTextSelected: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  // Info box
  infoBox: {
    backgroundColor: "#F8FAFC",
    borderLeftWidth: 4,
    borderLeftColor: "#64748B",
    padding: 12,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    marginTop: 8,
  },

  infoText: {
    fontSize: 13,
    color: "#475569",
    lineHeight: 19,
  },

  infoBold: {
    fontWeight: "700",
    color: "#334155",
  },

  // Upload box
  uploadBox: {
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: "#CBD5E1",
    borderRadius: 8,
    backgroundColor: "#FAFAFA",
  },

  uploadBoxPressed: {
    borderColor: "#2563EB",
    backgroundColor: "#EFF6FF",
  },

  uploadText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#2563EB",
    marginTop: 12,
    textAlign: "center",
  },

  uploadSubtext: {
    fontSize: 12,
    color: "#718096",
    marginTop: 6,
    lineHeight: 18,
    textAlign: "center",
  },

  // Selected file badge
  fileBadge: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    backgroundColor: "#F0FDF4",
    padding: 8,
    borderRadius: 6,
    gap: 6,
  },

  fileBadgeText: {
    flex: 1,
    fontSize: 12,
    color: "#16A34A",
  },

  removeFileButton: {
    padding: 2,
  },

  // Price breakdown
  priceBreakdownBox: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    padding: 16,
  },

  emptyPriceText: {
    color: "#718096",
    textAlign: "center",
    fontSize: 13,
  },

  priceRow: {
    flexDirection: "column",
    justifyContent: "space-between",
    marginBottom: 12,
    gap: 4,
  },

  priceLabel: {
    color: "#4A5568",
    fontSize: 13,
  },

  priceValue: {
    color: "#1F2937",
    fontSize: 14,
    fontWeight: "500",
  },

  priceTotalRow: {
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    paddingTop: 12,
    marginTop: 4,
    gap: 6,
  },

  priceTotalLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
  },

  priceTotalValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2563EB",
  },

  // Checkboxes
  checkboxSection: {
    marginTop: 24,
  },

  checkboxGroup: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginBottom: 14,
  },

  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },

  checkboxChecked: {
    backgroundColor: "#2563EB",
    borderColor: "#2563EB",
  },

  checkboxLabel: {
    flex: 1,
    fontSize: 13,
    color: "#4A5568",
    lineHeight: 19,
  },

  // Submit button
  submitButton: {
    width: "100%",
    backgroundColor: "#2563EB",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    minHeight: 48,
  },

  submitButtonDisabled: {
    backgroundColor: "#CBD5E1",
  },

  submitButtonPressed: {
    backgroundColor: "#1D4ED8",
  },

  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },

  alertContainer: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
  },

  alertIcon: {
    marginBottom: 16,
  },

  alertLoading: {
    marginBottom: 18,
    marginTop: 8,
  },

  alertTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
    textAlign: "center",
    marginBottom: 10,
  },

  alertMessage: {
    fontSize: 14,
    color: "#4B5563",
    textAlign: "center",
    lineHeight: 21,
  },

  alertButtons: {
    flexDirection: "row",
    width: "100%",
    gap: 10,
    marginTop: 24,
  },

  alertCancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },

  alertCancelText: {
    color: "#475569",
    fontWeight: "600",
    fontSize: 14,
  },

  alertConfirmButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },

  alertConfirmText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 14,
    textAlign: "center",
  },
});
