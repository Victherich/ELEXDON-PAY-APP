
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TextInput,
  Pressable,
  Modal,
  Platform,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import { useRouter } from "expo-router";
import { useApp } from "@/context/AppContext";

// --------------------------------------------------
// TYPES
// --------------------------------------------------

type SelectedDocument = DocumentPicker.DocumentPickerAsset;

type AlertType = "success" | "error" | "warning" | "confirm" | "loading";

type CustomAlertState = {
  visible: boolean;
  type: AlertType;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
};

// --------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------

const CompanyAnnualReturnsForm = ({
  userWalletBalance,
  onFilingSuccess,
}: {
  userWalletBalance?: number;
  onFilingSuccess?: () => void;
}) => {
  const router = useRouter();

  const { user, fetchUserProfileById, api_url, prices } = useApp();

  // --------------------------------------------------
  // FORM STATES
  // --------------------------------------------------

  const [companyName, setCompanyName] = useState("");
  const [rcNumber, setRcNumber] = useState("");
  const [nin, setNin] = useState("");
  const [turnover, setTurnover] = useState("");
  const [startingYear, setStartingYear] = useState("");
  const [includeAudit, setIncludeAudit] = useState(false);

  const [mergedDocument, setMergedDocument] =
    useState<SelectedDocument | null>(null);

  const [infoConfirmed, setInfoConfirmed] = useState(false);
  const [walletAuthorized, setWalletAuthorized] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [alertState, setAlertState] = useState<CustomAlertState>({
    visible: false,
    type: "error",
    title: "",
    message: "",
  });

  // --------------------------------------------------
  // PRICING
  // --------------------------------------------------

  const companyPriceItem = prices?.find((p: any) => p.id === "23");
  const companyPenaltyPriceItem = prices?.find((p: any) => p.id === "24");
  const companyAuditPriceItem = prices?.find((p: any) => p.id === "25");

  const BASE_PRICE_PER_YEAR = Number(companyPriceItem?.price || 0);
  const PENALTY_PER_YEAR = Number(companyPenaltyPriceItem?.price || 0);
  const AUDIT_PRICE = Number(companyAuditPriceItem?.price || 0);

  const CURRENT_COMPLETED_YEAR = 2025;

  // --------------------------------------------------
  // YEAR OPTIONS
  // --------------------------------------------------

  const yearOptions = useMemo(() => {
    const years: number[] = [];

    for (let year = CURRENT_COMPLETED_YEAR; year >= 2000; year--) {
      years.push(year);
    }

    return years;
  }, []);

  // --------------------------------------------------
  // DYNAMIC PRICE CALCULATION
  // --------------------------------------------------

  const pricing = useMemo(() => {
    if (!startingYear) {
      return {
        totalYears: 0,
        penaltyYears: 0,
        baseTotal: 0,
        penaltyTotal: 0,
        auditFee: 0,
        grandTotal: 0,
      };
    }

    const start = parseInt(startingYear, 10);

    const totalYears = CURRENT_COMPLETED_YEAR - start + 1;
    const penaltyYears = totalYears > 1 ? totalYears - 1 : 0;

    const baseTotal = totalYears * BASE_PRICE_PER_YEAR;
    const penaltyTotal = penaltyYears * PENALTY_PER_YEAR;
    const auditFee = includeAudit ? AUDIT_PRICE : 0;

    const grandTotal = baseTotal + penaltyTotal + auditFee;

    return {
      totalYears,
      penaltyYears,
      baseTotal,
      penaltyTotal,
      auditFee,
      grandTotal,
    };
  }, [
    startingYear,
    includeAudit,
    BASE_PRICE_PER_YEAR,
    PENALTY_PER_YEAR,
    AUDIT_PRICE,
  ]);

  // --------------------------------------------------
  // HELPERS
  // --------------------------------------------------

  const formatCurrency = (amount: number) => {
    return `₦${Number(amount || 0).toLocaleString("en-NG", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const showCustomAlert = (
    type: AlertType,
    title: string,
    message: string,
    options?: {
      confirmText?: string;
      cancelText?: string;
      onConfirm?: () => void;
      onCancel?: () => void;
    }
  ) => {
    setAlertState({
      visible: true,
      type,
      title,
      message,
      confirmText: options?.confirmText,
      cancelText: options?.cancelText,
      onConfirm: options?.onConfirm,
      onCancel: options?.onCancel,
    });
  };

  const closeAlert = () => {
    setAlertState((prev) => ({
      ...prev,
      visible: false,
    }));
  };

  const handleAlertConfirm = () => {
    const callback = alertState.onConfirm;

    closeAlert();

    if (callback) {
      callback();
    }
  };

  const handleAlertCancel = () => {
    const callback = alertState.onCancel;

    closeAlert();

    if (callback) {
      callback();
    }
  };

  const goBack = () => {
    router.replace("/cacreturns" as any);
  };

  // --------------------------------------------------
  // PDF UPLOAD
  // --------------------------------------------------

  const handleFileChange = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        multiple: false,
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];

      const fileName = file.name || "";
      const mimeType = file.mimeType || "";

      const isPdf =
        mimeType === "application/pdf" ||
        fileName.toLowerCase().endsWith(".pdf");

      if (!isPdf) {
        setMergedDocument(null);

        showCustomAlert(
          "error",
          "Invalid Format",
          "Please upload documents combined inside a single PDF file."
        );

        return;
      }

      const maxSizeBytes = 25 * 1024 * 1024;

      if (file.size && file.size > maxSizeBytes) {
        setMergedDocument(null);

        showCustomAlert(
          "error",
          "File Too Large",
          "The document file size must be less than 25MB."
        );

        return;
      }

      setMergedDocument(file);
    } catch (error) {
      console.error("Document picker error:", error);

      showCustomAlert(
        "error",
        "Upload Error",
        "Unable to select your document. Please try again."
      );
    }
  };

  // --------------------------------------------------
  // SUBMIT VALIDATION
  // --------------------------------------------------

  const handleSubmit = () => {
    if (
      !companyName.trim() ||
      !rcNumber.trim() ||
      !turnover.trim()
    ) {
      showCustomAlert(
        "error",
        "Missing Details",
        "Please complete all business parameters fields."
      );

      return;
    }

    if (nin.length !== 11 || !/^\d+$/.test(nin)) {
      showCustomAlert(
        "error",
        "Invalid NIN",
        "The NIN must contain exactly 11 numeric digits."
      );

      return;
    }

    if (!startingYear) {
      showCustomAlert(
        "error",
        "Select Year",
        "Please select a starting year boundary."
      );

      return;
    }

    if (!mergedDocument) {
      showCustomAlert(
        "error",
        "Upload Pack Missing",
        "Please select your merged PDF containing your CAC certificate and NIN slip."
      );

      return;
    }

    if (!infoConfirmed || !walletAuthorized) {
      showCustomAlert(
        "warning",
        "Agreement Required",
        "Please acknowledge the agreement conditions checkboxes."
      );

      return;
    }

    // Wallet balance validation remains commented out,
    // matching the original web component.

    showCustomAlert(
      "confirm",
      "Confirm Company Payment",
      `You will be charged ${formatCurrency(
        pricing.grandTotal
      )} from your wallet account. Proceed with registration data processing?`,
      {
        confirmText: "Yes, Deduct & File",
        cancelText: "Cancel",
        onConfirm: () => {
          submitApplication();
        },
      }
    );
  };

  // --------------------------------------------------
  // SUBMIT APPLICATION
  // --------------------------------------------------

  const submitApplication = async () => {
    if (isSubmitting) return;

    try {
      setIsSubmitting(true);

      showCustomAlert(
        "loading",
        "Uploading Data...",
        "Processing your filing records securely."
      );

      const formData = new FormData();

      formData.append("userId", String(user?.id || 0));
      formData.append("companyName", companyName.trim());
      formData.append("rcNumber", rcNumber.trim());
      formData.append("nin", nin);
      formData.append("turnover", turnover.trim());
      formData.append("startingYear", startingYear);
      formData.append("includeAudit", includeAudit ? "1" : "0");

      // --------------------------------------------------
      // WEB FILE UPLOAD
      // --------------------------------------------------

      if (Platform.OS === "web") {
        let fileToUpload: any = (mergedDocument as any)?.file;

        if (!fileToUpload) {
          const fileResponse = await fetch(mergedDocument!.uri);
          fileToUpload = await fileResponse.blob();
        }

        formData.append(
          "merged_document",
          fileToUpload,
          mergedDocument!.name || "company_documents.pdf"
        );
      } else {
        // --------------------------------------------------
        // ANDROID / IOS FILE UPLOAD
        // --------------------------------------------------

        formData.append(
          "merged_document",
          {
            uri: mergedDocument!.uri,
            name: mergedDocument!.name || "company_documents.pdf",
            type: mergedDocument!.mimeType || "application/pdf",
          } as any
        );
      }

      const response = await fetch(
        `${api_url}/file_company_annual_return.php`,
        {
          method: "POST",
          body: formData,
          // Do not manually set Content-Type.
          // React Native / browser will set the multipart boundary.
        }
      );

      const responseText = await response.text();

      let data: any;

      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error("The server returned an invalid response.");
      }

      if (!response.ok) {
        throw new Error(`HTTP network error code: ${response.status}`);
      }

      if (data.success) {
        setIsSubmitting(false);

        showCustomAlert(
          "success",
          "Company Filing Processed",
          data.message || "Filing complete.",
          {
            confirmText: "Continue",
            onConfirm: async () => {
              try {
                if (fetchUserProfileById && user?.id) {
                  await fetchUserProfileById(user.id);
                }

                if (onFilingSuccess) {
                  onFilingSuccess();
                }

                router.replace(
                  "/cacreturns" as any
                );
              } catch (error) {
                console.error("Profile refresh error:", error);

                router.replace(
                  "/cacreturns" as any
                );
              }
            },
          }
        );
      } else {
        setIsSubmitting(false);

        showCustomAlert(
          "error",
          "Transaction Terminated",
          data.error || "Backend process halted."
        );
      }
    } catch (error) {
      console.error("Company annual returns submission error:", error);

      setIsSubmitting(false);

      showCustomAlert(
        "error",
        "Network Connection Timeout",
        "A communication channel anomaly occurred. Retry shortly."
      );
    }
  };

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.formContainer}>
          {/* BACK BUTTON */}

          <Pressable
            onPress={goBack}
            style={styles.backButton}
          >
            <Ionicons
              name="arrow-back"
              size={18}
              color="#2563eb"
            />

            <Text style={styles.backButtonText}>
              Back to Select Return Type
            </Text>
          </Pressable>

          {/* HEADER */}

          <Text style={styles.formTitle}>
            Company Annual Returns
          </Text>

          <Text style={styles.formSubtitle}>
            Filing application interface for Private and Public Limited
            Liability Companies
          </Text>

          {/* BUSINESS DETAILS */}

          <SectionHeading title="Business Details" />

          <FormField label="Business / Company Name *">
            <TextInput
              style={styles.input}
              placeholder="Enter company name as registered with CAC"
              placeholderTextColor="#94a3b8"
              value={companyName}
              onChangeText={setCompanyName}
              autoCapitalize="words"
            />
          </FormField>

          <FormField label="RC / BN Number *">
            <TextInput
              style={styles.input}
              placeholder="Enter RC Company Number"
              placeholderTextColor="#94a3b8"
              value={rcNumber}
              onChangeText={setRcNumber}
              autoCapitalize="characters"
            />
          </FormField>

          <FormField label="NIN (11 digits) *">
            <TextInput
              style={styles.input}
              placeholder="Enter Managing Director's 11-digit NIN"
              placeholderTextColor="#94a3b8"
              value={nin}
              onChangeText={(value) =>
                setNin(value.replace(/\D/g, "").slice(0, 11))
              }
              keyboardType="numeric"
              maxLength={11}
            />
          </FormField>

          <FormField label="Total Turnover Per Year (₦) *">
            <TextInput
              style={styles.input}
              placeholder="e.g. 2500000"
              placeholderTextColor="#94a3b8"
              value={turnover}
              onChangeText={setTurnover}
              keyboardType="numeric"
            />
          </FormField>

          {/* STARTING YEAR */}

          <SectionHeading title="Select Starting Year" />

          <Text style={styles.label}>
            From which year do you want to start filing?
          </Text>

          <View style={styles.yearSelector}>
            <Pressable
              onPress={() =>
                showCustomAlert(
                  "confirm",
                  "Select Starting Year",
                  "Choose your earliest year of filing from the year options below.",
                  {
                    confirmText: "Okay",
                  }
                )
              }
              style={styles.yearSelectorHeader}
            >
              <Text
                style={[
                  styles.yearSelectorText,
                  !startingYear && styles.placeholderText,
                ]}
              >
                {startingYear || "-- Select Starting Year --"}
              </Text>

              <Ionicons
                name="chevron-down"
                size={20}
                color="#64748b"
              />
            </Pressable>

            <View style={styles.yearGrid}>
              {yearOptions.map((year) => {
                const selected = startingYear === String(year);

                return (
                  <Pressable
                    key={year}
                    onPress={() => setStartingYear(String(year))}
                    style={[
                      styles.yearOption,
                      selected && styles.yearOptionSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.yearOptionText,
                        selected && styles.yearOptionTextSelected,
                      ]}
                    >
                      {year}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.infoBoxTitle}>
              How it works:
            </Text>

            <Text style={styles.infoBoxText}>
              Select the earliest year you need to file. The system will
              automatically calculate all years from your selected year up
              to 2025.
            </Text>

            <Text style={[styles.infoBoxTitle, { marginTop: 10 }]}>
              Pricing:
            </Text>

            <Text style={styles.infoBoxText}>
              2025 (Base Year) costs base price only with no penalty.
              Earlier years add the base price plus a penalty fee per year.
            </Text>
          </View>

          {/* AUDIT OPTION */}

          <SectionHeading title="Audit Option" />

          <CheckboxRow
            checked={includeAudit}
            onPress={() => setIncludeAudit((prev) => !prev)}
            label={`Include Audit (+${formatCurrency(AUDIT_PRICE)} flat)`}
          />

          {/* DOCUMENT UPLOAD */}

          <SectionHeading title="Upload Documents" />

          <Text style={styles.label}>
            Combined Application Package (CAC Certificate & NIN Slip) *
          </Text>

          <Pressable
            onPress={handleFileChange}
            style={styles.uploadBox}
          >
            <Ionicons
              name="cloud-upload-outline"
              size={36}
              color="#2563eb"
            />

            <Text style={styles.uploadText}>
              Click to upload merged documents
            </Text>

            <Text style={styles.uploadSubtext}>
              Please merge your CAC Certificate and NIN Slip together into
              a single file.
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
                color="#16a34a"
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
                  color="#dc2626"
                />
              </Pressable>
            </View>
          )}

          {/* PRICE BREAKDOWN */}

          <SectionHeading title="Price Breakdown" />

          {!startingYear ? (
            <View style={styles.priceBox}>
              <Text style={styles.priceEmptyText}>
                Select a starting year to see price breakdown
              </Text>
            </View>
          ) : (
            <View style={styles.priceBox}>
              <PriceRow
                label="Filing Interval:"
                value={`${startingYear} — ${CURRENT_COMPLETED_YEAR} (${pricing.totalYears} Year${
                  pricing.totalYears > 1 ? "s" : ""
                })`}
              />

              <PriceRow
                label={`Base Filing Fees (${formatCurrency(
                  BASE_PRICE_PER_YEAR
                )} × ${pricing.totalYears}):`}
                value={formatCurrency(pricing.baseTotal)}
              />

              <PriceRow
                label={`Accumulated Penalties (${formatCurrency(
                  PENALTY_PER_YEAR
                )} × ${pricing.penaltyYears}):`}
                value={formatCurrency(pricing.penaltyTotal)}
              />

              {includeAudit && (
                <PriceRow
                  label="Audit Document Processing Fee:"
                  value={formatCurrency(pricing.auditFee)}
                />
              )}

              <View style={styles.priceDivider} />

              <PriceRow
                label="Total Calculated Amount:"
                value={formatCurrency(pricing.grandTotal)}
                total
              />
            </View>
          )}

          {/* AGREEMENTS */}

          <View style={styles.agreementContainer}>
            <CheckboxRow
              checked={infoConfirmed}
              onPress={() => setInfoConfirmed((prev) => !prev)}
              label="I confirm that all information provided is accurate and complete"
            />

            <CheckboxRow
              checked={walletAuthorized}
              onPress={() => setWalletAuthorized((prev) => !prev)}
              label="I authorize the deduction of the total amount from my wallet"
            />
          </View>

          {/* SUBMIT BUTTON */}

          <Pressable
            onPress={handleSubmit}
            disabled={
              !infoConfirmed ||
              !walletAuthorized ||
              !startingYear ||
              !mergedDocument ||
              isSubmitting
            }
            style={[
              styles.submitButton,
              (
                !infoConfirmed ||
                !walletAuthorized ||
                !startingYear ||
                !mergedDocument ||
                isSubmitting
              ) && styles.submitButtonDisabled,
            ]}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.submitButtonText}>
                Submit Application
              </Text>
            )}
          </Pressable>
        </View>
      </ScrollView>

      {/* CUSTOM ALERT MODAL */}

      <Modal
        visible={alertState.visible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => {
          if (alertState.type !== "loading") {
            closeAlert();
          }
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.alertModal}>
            {alertState.type === "loading" ? (
              <ActivityIndicator
                size="large"
                color="#2563eb"
                style={{ marginBottom: 16 }}
              />
            ) : (
              <View
                style={[
                  styles.alertIconContainer,
                  alertState.type === "success" && styles.successIcon,
                  alertState.type === "error" && styles.errorIcon,
                  alertState.type === "warning" && styles.warningIcon,
                  alertState.type === "confirm" && styles.confirmIcon,
                ]}
              >
                <Ionicons
                  name={
                    alertState.type === "success"
                      ? "checkmark-circle"
                      : alertState.type === "error"
                      ? "close-circle"
                      : alertState.type === "warning"
                      ? "alert-circle"
                      : "help-circle"
                  }
                  size={34}
                  color={
                    alertState.type === "success"
                      ? "#16a34a"
                      : alertState.type === "error"
                      ? "#dc2626"
                      : alertState.type === "warning"
                      ? "#d97706"
                      : "#2563eb"
                  }
                />
              </View>
            )}

            <Text style={styles.alertTitle}>
              {alertState.title}
            </Text>

            <Text style={styles.alertMessage}>
              {alertState.message}
            </Text>

            {alertState.type !== "loading" && (
              <View style={styles.alertButtonContainer}>
                {alertState.type === "confirm" && (
                  <Pressable
                    onPress={handleAlertCancel}
                    style={styles.alertCancelButton}
                  >
                    <Text style={styles.alertCancelText}>
                      {alertState.cancelText || "Cancel"}
                    </Text>
                  </Pressable>
                )}

                <Pressable
                  onPress={handleAlertConfirm}
                  style={styles.alertConfirmButton}
                >
                  <Text style={styles.alertConfirmText}>
                    {alertState.confirmText ||
                      (alertState.type === "success" ? "Continue" : "Okay")}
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

// --------------------------------------------------
// REUSABLE COMPONENTS
// --------------------------------------------------

const SectionHeading = ({ title }: { title: string }) => (
  <View style={styles.sectionHeadingContainer}>
    <Text style={styles.sectionHeadingText}>{title}</Text>
  </View>
);

const FormField = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <View style={styles.formGroup}>
    <Text style={styles.label}>{label}</Text>
    {children}
  </View>
);

const CheckboxRow = ({
  checked,
  onPress,
  label,
}: {
  checked: boolean;
  onPress: () => void;
  label: string;
}) => (
  <Pressable
    onPress={onPress}
    style={styles.checkboxRow}
  >
    <View
      style={[
        styles.checkbox,
        checked && styles.checkboxChecked,
      ]}
    >
      {checked && (
        <Ionicons
          name="checkmark"
          size={15}
          color="#ffffff"
        />
      )}
    </View>

    <Text style={styles.checkboxLabel}>{label}</Text>
  </Pressable>
);

const PriceRow = ({
  label,
  value,
  total = false,
}: {
  label: string;
  value: string;
  total?: boolean;
}) => (
  <View style={[styles.priceRow, total && styles.priceRowTotal]}>
    <Text
      style={[
        styles.priceRowLabel,
        total && styles.priceRowTotalText,
      ]}
    >
      {label}
    </Text>

    <Text
      style={[
        styles.priceRowValue,
        total && styles.priceRowTotalText,
      ]}
    >
      {value}
    </Text>
  </View>
);

// --------------------------------------------------
// STYLES
// --------------------------------------------------

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },

  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    paddingTop:40
  },

  formContainer: {
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    backgroundColor: "#ffffff",
    borderRadius: 12,
    // borderWidth: 1,
    borderColor: "#e5e7eb",
    padding: 20,
    // elevation: 2,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.00,
    shadowRadius: 3,
  },

  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 20,
  },

  backButtonText: {
    color: "#2563eb",
    fontSize: 14,
    fontWeight: "500",
  },

  formTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },

  formSubtitle: {
    fontSize: 14,
    color: "#64748b",
    marginBottom: 24,
    lineHeight: 20,
  },

  sectionHeadingContainer: {
    marginTop: 24,
    marginBottom: 16,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },

  sectionHeadingText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1f2937",
  },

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
    minHeight: 46,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    fontSize: 15,
    color: "#111827",
    backgroundColor: "#ffffff",
  },

  yearSelector: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: "#ffffff",
  },

  yearSelectorHeader: {
    minHeight: 46,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  yearSelectorText: {
    color: "#111827",
    fontSize: 15,
  },

  placeholderText: {
    color: "#94a3b8",
  },

  yearGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 8,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    maxHeight: 220,
  },

  yearOption: {
    width: "25%",
    padding: 8,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
  },

  yearOptionSelected: {
    backgroundColor: "#2563eb",
  },

  yearOptionText: {
    fontSize: 14,
    color: "#334155",
  },

  yearOptionTextSelected: {
    color: "#ffffff",
    fontWeight: "700",
  },

  infoBox: {
    backgroundColor: "#f8fafc",
    borderLeftWidth: 4,
    borderLeftColor: "#64748b",
    padding: 12,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    marginTop: 8,
  },

  infoBoxTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#475569",
  },

  infoBoxText: {
    fontSize: 13,
    lineHeight: 19,
    color: "#475569",
    marginTop: 3,
  },

  checkboxRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginBottom: 12,
  },

  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1.5,
    borderColor: "#94a3b8",
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },

  checkboxChecked: {
    backgroundColor: "#2563eb",
    borderColor: "#2563eb",
  },

  checkboxLabel: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: "#4a5568",
  },

  uploadBox: {
    minHeight: 150,
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: "#cbd5e1",
    borderRadius: 8,
    backgroundColor: "#fafafa",
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },

  uploadText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2563eb",
    marginTop: 10,
    textAlign: "center",
  },

  uploadSubtext: {
    fontSize: 12,
    color: "#718096",
    marginTop: 5,
    textAlign: "center",
    lineHeight: 18,
  },

  fileBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f0fdf4",
    padding: 10,
    borderRadius: 6,
    marginTop: 8,
    gap: 6,
  },

  fileBadgeText: {
    flex: 1,
    color: "#16a34a",
    fontSize: 12,
  },

  removeFileButton: {
    padding: 2,
  },

  priceBox: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    padding: 14,
  },

  priceEmptyText: {
    textAlign: "center",
    color: "#718096",
    fontSize: 13,
  },

  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 8,
  },

  priceRowLabel: {
    flex: 1,
    color: "#4a5568",
    fontSize: 13,
    lineHeight: 19,
  },

  priceRowValue: {
    color: "#4a5568",
    fontSize: 13,
    fontWeight: "500",
    textAlign: "right",
  },

  priceDivider: {
    height: 1,
    backgroundColor: "#e2e8f0",
    marginTop: 4,
    marginBottom: 10,
  },

  priceRowTotal: {
    marginTop: 2,
    marginBottom: 0,
  },

  priceRowTotalText: {
    color: "#111827",
    fontWeight: "700",
    fontSize: 14,
  },

  agreementContainer: {
    marginTop: 24,
  },

  submitButton: {
    width: "100%",
    backgroundColor: "#2563eb",
    minHeight: 48,
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
  },

  submitButtonDisabled: {
    backgroundColor: "#cbd5e1",
  },

  submitButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  alertModal: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
  },

  alertIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },

  successIcon: {
    backgroundColor: "#f0fdf4",
  },

  errorIcon: {
    backgroundColor: "#fef2f2",
  },

  warningIcon: {
    backgroundColor: "#fffbeb",
  },

  confirmIcon: {
    backgroundColor: "#eff6ff",
  },

  alertTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: "#111827",
    textAlign: "center",
    marginBottom: 8,
  },

  alertMessage: {
    fontSize: 14,
    lineHeight: 21,
    color: "#64748b",
    textAlign: "center",
  },

  alertButtonContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
    width: "100%",
    marginTop: 22,
  },

  alertCancelButton: {
    flex: 1,
    backgroundColor: "#f1f5f9",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },

  alertCancelText: {
    color: "#475569",
    fontWeight: "600",
  },

  alertConfirmButton: {
    flex: 1,
    backgroundColor: "#2563eb",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },

  alertConfirmText: {
    color: "#ffffff",
    fontWeight: "600",
    textAlign: "center",
  },
});

export default CompanyAnnualReturnsForm;
