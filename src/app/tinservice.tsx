import React, { useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TextInput,
  Pressable,
  Modal,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useApp } from '@/context/AppContext';

type CorporateType =
  | ''
  | 'Business Name'
  | 'Company'
  | 'Incorporated Trustee'
  | 'Limited Partnership'
  | 'Limited Liability Partnership';

type AlertType = 'success' | 'error' | 'question' | 'loading';

interface AlertState {
  visible: boolean;
  type: AlertType;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
}

const TinRetrievalForm = () => {
  const router = useRouter();

  const {
    user,
    fetchUserProfileById,
    api_url,
    prices,
  } = useApp();

  const [corporateType, setCorporateType] =
    useState<CorporateType>('');

  const [regNumber, setRegNumber] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [alert, setAlert] = useState<AlertState>({
    visible: false,
    type: 'error',
    title: '',
    message: '',
  });

  // SERVICE PRICE
  const tinRetrievalPriceItem = prices?.find(
    (p: any) => p.id === '28'
  );

  const SERVICE_FEE = Number(tinRetrievalPriceItem?.price || 0);

  const formattedPrice = SERVICE_FEE.toLocaleString('en-NG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  // ALERT FUNCTIONS
  const showAlert = (
    type: AlertType,
    title: string,
    message: string,
    onConfirm?: () => void
  ) => {
    setAlert({
      visible: true,
      type,
      title,
      message,
      onConfirm,
    });
  };

  const closeAlert = () => {
    setAlert((prev) => ({
      ...prev,
      visible: false,
    }));
  };

  const showConfirmation = () => {
    setAlert({
      visible: true,
      type: 'question',
      title: 'Confirm TIN Processing',
      message: `A sum of ₦${formattedPrice} will be deducted from your wallet balance. Proceed?`,
      confirmText: 'Yes, Process Order',
      cancelText: 'Cancel',
      onConfirm: () => {
        closeAlert();
        submitRequest();
      },
      onCancel: closeAlert,
    });
  };

  // FORM SUBMISSION
  const handleSubmit = () => {
    if (!corporateType) {
      showAlert(
        'error',
        'Selection Missing',
        'Please select a corporate type structure.'
      );
      return;
    }

    if (!regNumber.trim()) {
      showAlert(
        'error',
        'Input Empty',
        'Please enter your CAC Registration Number or Corporate ID.'
      );
      return;
    }

    showConfirmation();
  };

  // API REQUEST
  const submitRequest = async () => {
    try {
      setIsSubmitting(true);

      setAlert({
        visible: true,
        type: 'loading',
        title: 'Submitting Request...',
        message: 'Logging your TIN management query metrics.',
      });

      const formData = new FormData();

      formData.append('userId', String(user?.id || 0));
      formData.append('corporateType', corporateType);
      formData.append('regNumber', regNumber.trim());

      const response = await fetch(
        `${api_url}/process_tin_retrieval.php`,
        {
          method: 'POST',
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP code failure: ${response.status}`);
      }

      const data = await response.json();

      setIsSubmitting(false);

      if (data.success) {
        setCorporateType('');
        setRegNumber('');

        setAlert({
          visible: true,
          type: 'success',
          title: 'Order Submitted Successfully',
          message:
            data.message ||
            'TIN processing setup successfully completed.',
          confirmText: 'Continue',
          onConfirm: async () => {
            closeAlert();

            try {
              await fetchUserProfileById();
            } catch (profileError) {
              console.error(
                'Profile refresh failed:',
                profileError
              );
            }

            router.replace('/(tabs)/home' as any);
          },
        });
      } else {
        showAlert(
          'error',
          'Processing Halt',
          data.error ||
            'Server rejected submission execution blocks.'
        );
      }
    } catch (err) {
      console.error(err);

      setIsSubmitting(false);

      showAlert(
        'error',
        'Network Outage',
        'Could not contact the backend servers. Verify your connection rules.'
      );
    }
  };

  // NAVIGATION
  const handleBack = () => {
    router.replace('/(tabs)/home' as any);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardContainer}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.formContainer}>
            {/* BACK BUTTON */}
            <Pressable
              onPress={handleBack}
              style={styles.backButton}
            >
              <Ionicons
                name="arrow-back"
                size={18}
                color="#2563eb"
              />

              <Text style={styles.backButtonText}>
                Back to Services Portal
              </Text>
            </Pressable>

            {/* HEADER */}
            <Text style={styles.formTitle}>
              TIN Registration/Retrieval
            </Text>

            <Text style={styles.formSubtitle}>
              Register or Retrieve your Tax Identification Number
            </Text>

            {/* SERVICE CARD */}
            <View style={styles.selectionCard}>
              <View style={styles.cardMeta}>
                <Text style={styles.cardTitle}>
                  Corporate
                </Text>

                <Text style={styles.cardDescription}>
                  For business/company TIN registration/retrieval management
                </Text>
              </View>

              <Text style={styles.cardPrice}>
                ₦{formattedPrice}
              </Text>
            </View>

            {/* SECTION TITLE */}
            <Text style={styles.sectionTitle}>
              Corporate TIN Retrieval
            </Text>

            {/* CORPORATE TYPE */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>
                Corporate Type *
              </Text>

              <View style={styles.selectContainer}>
                <Ionicons
                  name="business-outline"
                  size={20}
                  color="#64748b"
                  style={styles.selectIcon}
                />

                <Text
                  style={[
                    styles.selectText,
                    !corporateType && styles.placeholderText,
                  ]}
                >
                  {corporateType ||
                    '-- Select Corporate Type --'}
                </Text>

                <Ionicons
                  name="chevron-down"
                  size={20}
                  color="#64748b"
                />
              </View>

              <View style={styles.optionsContainer}>
                {[
                  'Business Name',
                  'Company',
                  'Incorporated Trustee',
                  'Limited Partnership',
                  'Limited Liability Partnership',
                ].map((option) => {
                  const selected = corporateType === option;

                  return (
                    <Pressable
                      key={option}
                      onPress={() =>
                        setCorporateType(
                          option as CorporateType
                        )
                      }
                      style={[
                        styles.optionItem,
                        selected && styles.selectedOption,
                      ]}
                    >
                      <Text
                        style={[
                          styles.optionText,
                          selected &&
                            styles.selectedOptionText,
                        ]}
                      >
                        {option}
                      </Text>

                      {selected && (
                        <Ionicons
                          name="checkmark-circle"
                          size={20}
                          color="#2563eb"
                        />
                      )}
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* REGISTRATION NUMBER */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>
                Registration/ID Number *
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Enter your registration code numbers"
                placeholderTextColor="#94a3b8"
                value={regNumber}
                onChangeText={setRegNumber}
                autoCapitalize="characters"
                autoCorrect={false}
                editable={!isSubmitting}
              />

              <Text style={styles.fieldNote}>
                Note: Enter your CAC registration number or corporate ID as applicable.
              </Text>
            </View>

            {/* TOTAL SUMMARY */}
            <View style={styles.totalSummaryBox}>
              <Text style={styles.totalLabel}>
                Service Fee:
              </Text>

              <Text style={styles.totalPrice}>
                ₦{formattedPrice}
              </Text>
            </View>

            {/* SUBMIT BUTTON */}
            <Pressable
              onPress={handleSubmit}
              disabled={isSubmitting}
              style={[
                styles.submitButton,
                isSubmitting && styles.disabledButton,
              ]}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <>
                  <Ionicons
                    name="wallet-outline"
                    size={20}
                    color="#ffffff"
                  />

                  <Text style={styles.submitButtonText}>
                    Pay & Submit Request
                  </Text>
                </>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* CUSTOM ALERT MODAL */}
      <Modal
        visible={alert.visible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => {
          if (alert.type !== 'loading') {
            closeAlert();
          }
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.alertContainer}>
            {/* ALERT ICON */}
            <View
              style={[
                styles.alertIconContainer,
                alert.type === 'success' &&
                  styles.successIcon,
                alert.type === 'error' &&
                  styles.errorIcon,
                alert.type === 'question' &&
                  styles.questionIcon,
              ]}
            >
              {alert.type === 'loading' ? (
                <ActivityIndicator
                  size="large"
                  color="#2563eb"
                />
              ) : (
                <Ionicons
                  name={
                    alert.type === 'success'
                      ? 'checkmark-circle'
                      : alert.type === 'error'
                      ? 'close-circle'
                      : 'help-circle'
                  }
                  size={42}
                  color={
                    alert.type === 'success'
                      ? '#16a34a'
                      : alert.type === 'error'
                      ? '#dc2626'
                      : '#2563eb'
                  }
                />
              )}
            </View>

            {/* ALERT TITLE */}
            <Text style={styles.alertTitle}>
              {alert.title}
            </Text>

            {/* ALERT MESSAGE */}
            <Text style={styles.alertMessage}>
              {alert.message}
            </Text>

            {/* ALERT BUTTONS */}
            {alert.type !== 'loading' && (
              <View style={styles.alertButtons}>
                {alert.type === 'question' && (
                  <Pressable
                    onPress={alert.onCancel}
                    style={styles.cancelButton}
                  >
                    <Text style={styles.cancelButtonText}>
                      {alert.cancelText || 'Cancel'}
                    </Text>
                  </Pressable>
                )}

                <Pressable
                  onPress={() => {
                    if (alert.onConfirm) {
                      alert.onConfirm();
                    } else {
                      closeAlert();
                    }
                  }}
                  style={[
                    styles.confirmButton,
                    alert.type === 'success' &&
                      styles.successButton,
                  ]}
                >
                  <Text style={styles.confirmButtonText}>
                    {alert.confirmText ||
                      (alert.type === 'question'
                        ? 'Yes, Process Order'
                        : 'Okay')}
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

// STYLES
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },

  keyboardContainer: {
    flex: 1,
  },

  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    paddingTop:40
  },

  formContainer: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    padding: 20,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    // borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    // elevation: 2,
  },

  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 6,
  },

  backButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2563eb',
  },

  formTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2563eb',
    marginBottom: 4,
  },

  formSubtitle: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 24,
    lineHeight: 21,
  },

  selectionCard: {
    borderWidth: 2,
    borderColor: '#2563eb',
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },

  cardMeta: {
    flex: 1,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 4,
  },

  cardDescription: {
    fontSize: 13,
    color: '#64748b',
    lineHeight: 19,
  },

  cardPrice: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0f172a',
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginTop: 24,
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    paddingBottom: 8,
  },

  formGroup: {
    marginBottom: 16,
  },

  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 6,
  },

  input: {
    width: '100%',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    fontSize: 15,
    color: '#111827',
    backgroundColor: '#ffffff',
  },

  selectContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    gap: 8,
  },

  selectIcon: {
    marginRight: 2,
  },

  selectText: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
  },

  placeholderText: {
    color: '#94a3b8',
  },

  optionsContainer: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    overflow: 'hidden',
  },

  optionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },

  selectedOption: {
    backgroundColor: '#eff6ff',
  },

  optionText: {
    fontSize: 14,
    color: '#374151',
  },

  selectedOptionText: {
    color: '#2563eb',
    fontWeight: '600',
  },

  fieldNote: {
    marginTop: 4,
    fontSize: 12,
    color: '#64748b',
    lineHeight: 18,
  },

  totalSummaryBox: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 24,
  },

  totalLabel: {
    fontWeight: '600',
    fontSize: 15,
    color: '#0f172a',
  },

  totalPrice: {
    fontWeight: '700',
    fontSize: 15,
    color: '#0f172a',
  },

  submitButton: {
    width: '100%',
    backgroundColor: '#2563eb',
    padding: 14,
    borderRadius: 8,
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },

  disabledButton: {
    opacity: 0.6,
  },

  submitButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 16,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },

  alertContainer: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    elevation: 10,
  },

  alertIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },

  successIcon: {
    backgroundColor: '#f0fdf4',
  },

  errorIcon: {
    backgroundColor: '#fef2f2',
  },

  questionIcon: {
    backgroundColor: '#eff6ff',
  },

  alertTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 10,
  },

  alertMessage: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 22,
  },

  alertButtons: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'center',
    gap: 10,
    marginTop: 24,
  },

  cancelButton: {
    flex: 1,
    backgroundColor: '#64748b',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },

  cancelButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },

  confirmButton: {
    flex: 1,
    backgroundColor: '#2563eb',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },

  successButton: {
    backgroundColor: '#16a34a',
  },

  confirmButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default TinRetrievalForm;