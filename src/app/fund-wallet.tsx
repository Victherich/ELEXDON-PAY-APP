
// import React, { useState, useRef } from 'react';
// import {
//   StyleSheet,
//   Text,
//   View,
//   TextInput,
//   TouchableOpacity,
//   SafeAreaView,
//   Modal,
//   ActivityIndicator,
//   KeyboardAvoidingView,
//   Platform,
// } from 'react-native';

// import { useRouter } from 'expo-router';
// import { Ionicons } from '@expo/vector-icons';
// import { LinearGradient } from 'expo-linear-gradient';
// import { usePaystack } from 'react-native-paystack-webview';
// import { useApp } from '../context/AppContext';

// // Your existing Paystack public key
// const PAYSTACK_PUBLIC_KEY =
//   'pk_live_3626fe7772aaca28a10724ebb1f9727dfcc5d6cb';

// export default function FundWalletScreen() {
//   const router = useRouter();
//   const { user, api_url, setUser } = useApp();

//   // Native Paystack checkout hook
//   const { popup } = usePaystack();

//   // Prevent duplicate payment processing
//   const paymentProcessingRef = useRef(false);

//   const [amountInput, setAmountInput] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [generatedReference, setGeneratedReference] = useState('');

//   // Custom alert modal states
//   const [alertModalVisible, setAlertModalVisible] = useState(false);
//   const [alertType, setAlertType] = useState<
//     'success' | 'error' | 'warning'
//   >('success');

//   const [alertTitle, setAlertTitle] = useState('');
//   const [alertMessage, setAlertMessage] = useState('');
//   const [onAlertClose, setOnAlertClose] = useState<
//     (() => void) | null
//   >(null);

//   // SHOW CUSTOM ALERT
//   const showAlert = (
//     type: 'success' | 'error' | 'warning',
//     title: string,
//     message: string,
//     action?: () => void
//   ) => {
//     setAlertType(type);
//     setAlertTitle(title);
//     setAlertMessage(message);
//     setOnAlertClose(() => action || null);
//     setAlertModalVisible(true);
//   };

//   // HANDLE SUCCESSFUL PAYMENT CALLBACK
//   const handlePaystackSuccess = async (res: any) => {
//     if (paymentProcessingRef.current) return;

//     paymentProcessingRef.current = true;
//     setLoading(true);

//     const fundingAmount = parseFloat(amountInput);

//     const transactionReference =
//       res?.transactionRef?.reference ||
//       res?.reference ||
//       res?.trxref ||
//       generatedReference;

//     try {
//       if (!transactionReference) {
//         throw new Error('Transaction reference is missing.');
//       }

//       const response = await fetch(
//         `${api_url}/save_direct_payment.php`,
//         {
//           method: 'POST',
//           headers: {
//             'Content-Type': 'application/json',
//           },
//           body: JSON.stringify({
//             userId: user?.id || 0,
//             reference: transactionReference,
//             amount: fundingAmount,
//             service: 'Wallet Top-up',
//           }),
//         }
//       );

//       const data = await response.json();

//       if (!response.ok || !data.success) {
//         showAlert(
//           'warning',
//           'Payment Update Pending',
//           data.error ||
//             'Payment callback received, but wallet update failed. Please contact support.'
//         );
//         return;
//       }

//       if (data.userInfo) {
//         setUser(data.userInfo);
//       }

//       setAmountInput('');
//       setGeneratedReference('');

//       showAlert(
//         'success',
//         'Wallet Funded',
//         `₦${fundingAmount.toLocaleString()} has been added successfully.`,
//         () => router.replace('/(tabs)/home')
//       );
//     } catch (error: any) {
//       showAlert(
//         'error',
//         'Network Error',
//         error?.message ||
//           'Unable to contact the backend ledger system.'
//       );
//     } finally {
//       setLoading(false);
//       paymentProcessingRef.current = false;
//     }
//   };

//   // INITIATE PAYSTACK PAYMENT
//   const handleInitiatePayment = async () => {
//     const email = user?.email;
//     const fundingAmount = parseFloat(amountInput);

//     // Validate user email
//     if (!email) {
//       showAlert(
//         'error',
//         'Identity Missing',
//         'Please log into your account first.'
//       );
//       return;
//     }

//     // Validate amount
//     if (
//       !amountInput ||
//       !Number.isFinite(fundingAmount) ||
//       fundingAmount < 100
//     ) {
//       showAlert(
//         'warning',
//         'Validation Error',
//         'Minimum top-up target is ₦100.00'
//       );
//       return;
//     }

//     if (loading || paymentProcessingRef.current) return;

//     // Generate transaction reference
//     const ref =
//       'ELX' +
//       Date.now() +
//       Math.floor(Math.random() * 999);

//     setGeneratedReference(ref);

//     try {
//       // ==========================================
//       // WEB CHECKOUT - PAYSTACK INLINEJS
//       // ==========================================
//       if (Platform.OS === 'web') {
//         const PaystackInline = await import('@paystack/inline-js');

//         const Paystack = PaystackInline.default;
//         const paystackInstance = new Paystack();

//         await paystackInstance.checkout({
//           key: PAYSTACK_PUBLIC_KEY,
//           email: email,

//           // Paystack InlineJS requires amount in kobo
//           amount: Math.round(fundingAmount * 100),

//           currency: 'NGN',
//           reference: ref,

//           onSuccess: (res: any) => {
//             handlePaystackSuccess(res);
//           },

//           onCancel: () => {
//             setGeneratedReference('');

//             showAlert(
//               'warning',
//               'Payment Cancelled',
//               'Payment interaction window dismissed.'
//             );
//           },

//           onError: (error: any) => {
//             setGeneratedReference('');

//             showAlert(
//               'error',
//               'Payment Error',
//               error?.message ||
//                 'Unable to load Paystack checkout. Please try again.'
//             );
//           },
//         });

//         return;
//       }

//       // ==========================================
//       // ANDROID / IOS CHECKOUT - EXISTING SDK
//       // ==========================================
//       popup.checkout({
//         email: email,
//         amount: fundingAmount,
//         reference: ref,

//         onSuccess: (res: any) => {
//           handlePaystackSuccess(res);
//         },

//         onCancel: () => {
//           setGeneratedReference('');

//           showAlert(
//             'warning',
//             'Payment Cancelled',
//             'Payment interaction window dismissed.'
//           );
//         },

//         onError: (error: any) => {
//           setGeneratedReference('');

//           showAlert(
//             'error',
//             'Payment Error',
//             error?.message ||
//               'Unable to load Paystack checkout. Please try again.'
//           );
//         },
//       });
//     } catch (error: any) {
//       setGeneratedReference('');

//       showAlert(
//         'error',
//         'Payment Error',
//         error?.message ||
//           'Unable to initiate payment. Please try again.'
//       );
//     }
//   };

//   return (
//     <SafeAreaView style={styles.safeArea}>
//       <KeyboardAvoidingView
//         behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
//         style={styles.container}
//       >
//         {/* HEADER */}
//         <View style={styles.headerRow}>
//           <TouchableOpacity
//             style={styles.backButton}
//            onPress={() => {
//   if (router.canGoBack()) {
//     router.back();
//   } else {
//     router.replace('/(tabs)/home');
//   }
// }}
//             disabled={loading}
//           >
//             <Ionicons
//               name="arrow-back"
//               size={20}
//               color="#0f172a"
//             />
//           </TouchableOpacity>

//           <Text style={styles.headerTitle}>Fund Wallet</Text>

//           <View style={{ width: 40 }} />
//         </View>

//         {/* FUND WALLET CARD */}
//         <View style={styles.card}>
//           <Text style={styles.title}>
//             Quick Fund Wallet
//           </Text>

//           <Text style={styles.subtitle}>
//             Enter an amount below to top up your ELEXDON CONNECT
//             account balances instantly.
//           </Text>

//           {/* AMOUNT INPUT */}
//           <View style={styles.inputWrapper}>
//             <Text style={styles.inputLabel}>
//               Specify Top-up Amount (NGN)
//             </Text>

//             <TextInput
//               style={styles.numericInputField}
//               placeholder="Enter amount (e.g. 5000)"
//               placeholderTextColor="#94a3b8"
//               keyboardType="decimal-pad"
//               value={amountInput}
//               editable={!loading}
//               onChangeText={(value) => {
//                 // Permit digits and one decimal point
//                 const cleaned = value.replace(/[^0-9.]/g, '');
//                 const parts = cleaned.split('.');

//                 const formatted =
//                   parts.length > 2
//                     ? parts[0] + '.' + parts.slice(1).join('')
//                     : cleaned;

//                 setAmountInput(formatted);
//               }}
//             />
//           </View>

//           {/* PAY BUTTON */}
//           <TouchableOpacity
//             activeOpacity={0.85}
//             disabled={
//               loading ||
//               !amountInput ||
//               !Number.isFinite(parseFloat(amountInput)) ||
//               parseFloat(amountInput) < 100
//             }
//             onPress={handleInitiatePayment}
//             style={styles.buttonWrapper}
//           >
//             <LinearGradient
//               colors={['#2563eb', '#7c3aed']}
//               start={{ x: 0, y: 0 }}
//               end={{ x: 1, y: 0 }}
//               style={[
//                 styles.primaryButton,
//                 (!amountInput ||
//                   parseFloat(amountInput) < 100 ||
//                   loading) &&
//                   styles.disabledButton,
//               ]}
//             >
//               {loading ? (
//                 <ActivityIndicator color="#ffffff" />
//               ) : (
//                 <Text style={styles.primaryButtonText}>
//                   {amountInput &&
//                   Number.isFinite(parseFloat(amountInput)) &&
//                   parseFloat(amountInput) >= 100
//                     ? `Pay Now (₦${parseFloat(
//                         amountInput
//                       ).toLocaleString()})`
//                     : 'Pay Now'}
//                 </Text>
//               )}
//             </LinearGradient>
//           </TouchableOpacity>
//         </View>

//         {/* CUSTOM ALERT MODAL */}
//         <Modal
//           animationType="fade"
//           transparent={true}
//           visible={alertModalVisible}
//           onRequestClose={() =>
//             setAlertModalVisible(false)
//           }
//         >
//           <View style={styles.modalOverlay}>
//             <View style={styles.modalContent}>
//               {/* ALERT ICON */}
//               <View
//                 style={[
//                   styles.modalIconWrap,
//                   alertType === 'success' &&
//                     styles.successIconWrap,
//                   alertType === 'error' &&
//                     styles.errorIconWrap,
//                   alertType === 'warning' &&
//                     styles.warningIconWrap,
//                 ]}
//               >
//                 <Ionicons
//                   name={
//                     alertType === 'success'
//                       ? 'checkmark'
//                       : alertType === 'error'
//                       ? 'close'
//                       : 'alert'
//                   }
//                   size={32}
//                   color={
//                     alertType === 'success'
//                       ? '#16a34a'
//                       : alertType === 'error'
//                       ? '#dc2626'
//                       : '#d97706'
//                   }
//                 />
//               </View>

//               {/* ALERT TITLE */}
//               <Text style={styles.modalTitle}>
//                 {alertTitle}
//               </Text>

//               {/* ALERT MESSAGE */}
//               <Text style={styles.modalMessage}>
//                 {alertMessage}
//               </Text>

//               {/* ALERT BUTTON */}
//               <TouchableOpacity
//                 style={[
//                   styles.modalButton,
//                   alertType === 'error'
//                     ? styles.errorButton
//                     : styles.successButton,
//                 ]}
//                 activeOpacity={0.8}
//                 onPress={() => {
//                   setAlertModalVisible(false);

//                   const action = onAlertClose;
//                   setOnAlertClose(null);

//                   if (action) {
//                     action();
//                   }
//                 }}
//               >
//                 <Text style={styles.modalButtonText}>
//                   OK
//                 </Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </Modal>
//       </KeyboardAvoidingView>
//     </SafeAreaView>
//   );
// }

// // STYLES
// const styles = StyleSheet.create({
//   safeArea: {
//     flex: 1,
//     backgroundColor: '#f8fafc',
//   },

//   container: {
//     flex: 1,
//     padding: 16,
//     justifyContent: 'center',
//     alignItems: 'center',
//     paddingTop:40
//   },

//   headerRow: {
//     position: 'absolute',
//     top: 20,
//     left: 16,
//     right: 16,
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//   },

//   backButton: {
//     width: 40,
//     height: 40,
//     borderRadius: 12,
//     backgroundColor: '#ffffff',
//     alignItems: 'center',
//     justifyContent: 'center',
//     borderWidth: 1.5,
//     borderColor: '#e2e8f0',
//   },

//   headerTitle: {
//     fontSize: 18,
//     fontWeight: '900',
//     color: '#0f172a',
//   },

//   card: {
//     width: '100%',
//     maxWidth: 420,
//     backgroundColor: '#ffffff',
//     borderRadius: 20,
//     padding: 20,
//     borderWidth: 1.5,
//     borderColor: '#e2e8f0',
//     shadowColor: '#0f172a',
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.05,
//     shadowRadius: 10,
//     elevation: 3,
//   },

//   title: {
//     fontSize: 22,
//     color: '#2563eb',
//     marginBottom: 6,
//     fontWeight: '900',
//     letterSpacing: -0.5,
//   },

//   subtitle: {
//     fontSize: 13,
//     color: '#64748b',
//     marginBottom: 20,
//     lineHeight: 18,
//     fontWeight: '500',
//   },

//   inputWrapper: {
//     gap: 8,
//   },

//   inputLabel: {
//     fontSize: 12,
//     fontWeight: '800',
//     textTransform: 'uppercase',
//     color: '#475569',
//     letterSpacing: 0.5,
//   },

//   numericInputField: {
//     width: '100%',
//     padding: 14,
//     fontSize: 18,
//     fontWeight: '800',
//     borderWidth: 1.5,
//     borderColor: '#cbd5e1',
//     borderRadius: 12,
//     color: '#0f172a',
//     backgroundColor: '#f8fafc',
//   },

//   buttonWrapper: {
//     marginTop: 20,
//   },

//   primaryButton: {
//     paddingVertical: 16,
//     borderRadius: 12,
//     alignItems: 'center',
//     shadowColor: '#7c3aed',
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.25,
//     shadowRadius: 8,
//     elevation: 4,
//   },

//   disabledButton: {
//     opacity: 0.6,
//   },

//   primaryButtonText: {
//     color: '#ffffff',
//     fontSize: 16,
//     fontWeight: 'bold',
//   },

//   modalOverlay: {
//     flex: 1,
//     backgroundColor: 'rgba(15, 23, 42, 0.6)',
//     justifyContent: 'center',
//     alignItems: 'center',
//     padding: 24,
//   },

//   modalContent: {
//     backgroundColor: '#ffffff',
//     width: '100%',
//     maxWidth: 340,
//     borderRadius: 20,
//     padding: 24,
//     alignItems: 'center',
//     shadowColor: '#0f172a',
//     shadowOffset: { width: 0, height: 10 },
//     shadowOpacity: 0.2,
//     shadowRadius: 15,
//     elevation: 10,
//   },

//   modalIconWrap: {
//     width: 64,
//     height: 64,
//     borderRadius: 32,
//     alignItems: 'center',
//     justifyContent: 'center',
//     marginBottom: 16,
//   },

//   successIconWrap: {
//     backgroundColor: '#dcfce7',
//   },

//   errorIconWrap: {
//     backgroundColor: '#fee2e2',
//   },

//   warningIconWrap: {
//     backgroundColor: '#fef3c7',
//   },

//   modalTitle: {
//     fontSize: 20,
//     fontWeight: '900',
//     color: '#0f172a',
//     textAlign: 'center',
//     marginBottom: 8,
//   },

//   modalMessage: {
//     fontSize: 14,
//     color: '#64748b',
//     textAlign: 'center',
//     lineHeight: 20,
//     marginBottom: 24,
//   },

//   modalButton: {
//     width: '100%',
//     paddingVertical: 14,
//     borderRadius: 12,
//     alignItems: 'center',
//   },

//   successButton: {
//     backgroundColor: '#2563eb',
//   },

//   errorButton: {
//     backgroundColor: '#dc2626',
//   },

//   modalButtonText: {
//     color: '#ffffff',
//     fontSize: 15,
//     fontWeight: 'bold',
//   },
// });






import React, { useState, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  Modal,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { usePaystack } from 'react-native-paystack-webview';
import { useApp } from '../context/AppContext';

// Your existing Paystack public key
const PAYSTACK_PUBLIC_KEY =
  'pk_live_3626fe7772aaca28a10724ebb1f9727dfcc5d6cb';

export default function FundWalletScreen() {
  const router = useRouter();
  const { user, api_url, setUser } = useApp();

  // Native Paystack checkout hook
  const { popup } = usePaystack();

  // Prevent duplicate payment processing
  const paymentProcessingRef = useRef(false);

  const [amountInput, setAmountInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatedReference, setGeneratedReference] = useState('');

  // Custom alert modal states
  const [alertModalVisible, setAlertModalVisible] = useState(false);
  const [alertType, setAlertType] = useState<
    'success' | 'error' | 'warning'
  >('success');

  const [alertTitle, setAlertTitle] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [onAlertClose, setOnAlertClose] = useState<
    (() => void) | null
  >(null);

  // SHOW CUSTOM ALERT
  const showAlert = (
    type: 'success' | 'error' | 'warning',
    title: string,
    message: string,
    action?: () => void
  ) => {
    setAlertType(type);
    setAlertTitle(title);
    setAlertMessage(message);
    setOnAlertClose(() => action || null);
    setAlertModalVisible(true);
  };

  // HANDLE SUCCESSFUL PAYMENT CALLBACK
  const handlePaystackSuccess = async (res: any) => {
    if (paymentProcessingRef.current) return;

    paymentProcessingRef.current = true;
    setLoading(true);

    const fundingAmount = parseFloat(amountInput);

    const transactionReference =
      res?.transactionRef?.reference ||
      res?.reference ||
      res?.trxref ||
      generatedReference;

    try {
      if (!transactionReference) {
        throw new Error('Transaction reference is missing.');
      }

      const response = await fetch(
        `${api_url}/save_direct_payment.php`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userId: user?.id || 0,
            reference: transactionReference,
            amount: fundingAmount,
            service: 'Wallet Top-up',
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        showAlert(
          'warning',
          'Payment Update Pending',
          data.error ||
            'Payment callback received, but wallet update failed. Please contact support.'
        );
        return;
      }

      if (data.userInfo) {
        setUser(data.userInfo);
      }

      setAmountInput('');
      setGeneratedReference('');

      showAlert(
        'success',
        'Wallet Funded',
        `₦${fundingAmount.toLocaleString()} has been added successfully.`,
        () => router.replace('/(tabs)/home')
      );
    } catch (error: any) {
      showAlert(
        'error',
        'Network Error',
        error?.message ||
          'Unable to contact the backend ledger system.'
      );
    } finally {
      setLoading(false);
      paymentProcessingRef.current = false;
    }
  };

  // INITIATE PAYSTACK PAYMENT
  const handleInitiatePayment = async () => {
    const email = user?.email;
    const fundingAmount = parseFloat(amountInput);

    // Validate user email
    if (!email) {
      showAlert(
        'error',
        'Identity Missing',
        'Please log into your account first.'
      );
      return;
    }

    // Validate amount
    if (
      !amountInput ||
      !Number.isFinite(fundingAmount) ||
      fundingAmount < 100
    ) {
      showAlert(
        'warning',
        'Validation Error',
        'Minimum top-up target is ₦100.00'
      );
      return;
    }

    if (loading || paymentProcessingRef.current) return;

    // Generate transaction reference
    const ref =
      'ELX' +
      Date.now() +
      Math.floor(Math.random() * 999);

    setGeneratedReference(ref);

    try {
      // ==========================================
      // WEB CHECKOUT - PAYSTACK INLINEJS
      // ==========================================
      if (Platform.OS === 'web') {
        const PaystackInline = await import('@paystack/inline-js');

        const Paystack = PaystackInline.default;
        const paystackInstance = new Paystack();

        await paystackInstance.checkout({
          key: PAYSTACK_PUBLIC_KEY,
          email: email,

          // Paystack InlineJS requires amount in kobo
          amount: Math.round(fundingAmount * 100),

          currency: 'NGN',
          reference: ref,

          // Show the payment channels supported for this NGN transaction.
          // Paystack may still hide channels that are not enabled/eligible
          // for your account or transaction.
          channels: [
            'card',
            'bank',
            'bank_transfer',
            'ussd',
            'qr',
          ],

          onSuccess: (res: any) => {
            handlePaystackSuccess(res);
          },

          onCancel: () => {
            setGeneratedReference('');

            showAlert(
              'warning',
              'Payment Cancelled',
              'Payment interaction window dismissed.'
            );
          },

          onError: (error: any) => {
            setGeneratedReference('');

            showAlert(
              'error',
              'Payment Error',
              error?.message ||
                'Unable to load Paystack checkout. Please try again.'
            );
          },
        });

        return;
      }

      // ==========================================
      // ANDROID / IOS CHECKOUT - EXISTING SDK
      // ==========================================
      // For this package, payment channels are configured globally on
      // PaystackProvider using its `defaultChannels` prop (not here).
      // See the provider setup instructions accompanying this page.
      popup.checkout({
        email: email,
        amount: fundingAmount,
        reference: ref,

        onSuccess: (res: any) => {
          handlePaystackSuccess(res);
        },

        onCancel: () => {
          setGeneratedReference('');

          showAlert(
            'warning',
            'Payment Cancelled',
            'Payment interaction window dismissed.'
          );
        },

        onError: (error: any) => {
          setGeneratedReference('');

          showAlert(
            'error',
            'Payment Error',
            error?.message ||
              'Unable to load Paystack checkout. Please try again.'
          );
        },
      });
    } catch (error: any) {
      setGeneratedReference('');

      showAlert(
        'error',
        'Payment Error',
        error?.message ||
          'Unable to initiate payment. Please try again.'
      );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        {/* HEADER */}
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.backButton}
           onPress={() => {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/(tabs)/home');
  }
}}
            disabled={loading}
          >
            <Ionicons
              name="arrow-back"
              size={20}
              color="#0f172a"
            />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Fund Wallet</Text>

          <View style={{ width: 40 }} />
        </View>

        {/* FUND WALLET CARD */}
        <View style={styles.card}>
          <Text style={styles.title}>
            Quick Fund Wallet
          </Text>

          <Text style={styles.subtitle}>
            Enter an amount below to top up your ELEXDON CONNECT
            account balances instantly.
          </Text>

          {/* AMOUNT INPUT */}
          <View style={styles.inputWrapper}>
            <Text style={styles.inputLabel}>
              Specify Top-up Amount (NGN)
            </Text>

            <TextInput
              style={styles.numericInputField}
              placeholder="Enter amount (e.g. 5000)"
              placeholderTextColor="#94a3b8"
              keyboardType="decimal-pad"
              value={amountInput}
              editable={!loading}
              onChangeText={(value) => {
                // Permit digits and one decimal point
                const cleaned = value.replace(/[^0-9.]/g, '');
                const parts = cleaned.split('.');

                const formatted =
                  parts.length > 2
                    ? parts[0] + '.' + parts.slice(1).join('')
                    : cleaned;

                setAmountInput(formatted);
              }}
            />
          </View>

          {/* PAY BUTTON */}
          <TouchableOpacity
            activeOpacity={0.85}
            disabled={
              loading ||
              !amountInput ||
              !Number.isFinite(parseFloat(amountInput)) ||
              parseFloat(amountInput) < 100
            }
            onPress={handleInitiatePayment}
            style={styles.buttonWrapper}
          >
            <LinearGradient
              colors={['#2563eb', '#7c3aed']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[
                styles.primaryButton,
                (!amountInput ||
                  parseFloat(amountInput) < 100 ||
                  loading) &&
                  styles.disabledButton,
              ]}
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.primaryButtonText}>
                  {amountInput &&
                  Number.isFinite(parseFloat(amountInput)) &&
                  parseFloat(amountInput) >= 100
                    ? `Pay Now (₦${parseFloat(
                        amountInput
                      ).toLocaleString()})`
                    : 'Pay Now'}
                </Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* CUSTOM ALERT MODAL */}
        <Modal
          animationType="fade"
          transparent={true}
          visible={alertModalVisible}
          onRequestClose={() =>
            setAlertModalVisible(false)
          }
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              {/* ALERT ICON */}
              <View
                style={[
                  styles.modalIconWrap,
                  alertType === 'success' &&
                    styles.successIconWrap,
                  alertType === 'error' &&
                    styles.errorIconWrap,
                  alertType === 'warning' &&
                    styles.warningIconWrap,
                ]}
              >
                <Ionicons
                  name={
                    alertType === 'success'
                      ? 'checkmark'
                      : alertType === 'error'
                      ? 'close'
                      : 'alert'
                  }
                  size={32}
                  color={
                    alertType === 'success'
                      ? '#16a34a'
                      : alertType === 'error'
                      ? '#dc2626'
                      : '#d97706'
                  }
                />
              </View>

              {/* ALERT TITLE */}
              <Text style={styles.modalTitle}>
                {alertTitle}
              </Text>

              {/* ALERT MESSAGE */}
              <Text style={styles.modalMessage}>
                {alertMessage}
              </Text>

              {/* ALERT BUTTON */}
              <TouchableOpacity
                style={[
                  styles.modalButton,
                  alertType === 'error'
                    ? styles.errorButton
                    : styles.successButton,
                ]}
                activeOpacity={0.8}
                onPress={() => {
                  setAlertModalVisible(false);

                  const action = onAlertClose;
                  setOnAlertClose(null);

                  if (action) {
                    action();
                  }
                }}
              >
                <Text style={styles.modalButtonText}>
                  OK
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// STYLES
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },

  container: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop:40
  },

  headerRow: {
    position: 'absolute',
    top: 20,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0f172a',
  },

  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },

  title: {
    fontSize: 22,
    color: '#2563eb',
    marginBottom: 6,
    fontWeight: '900',
    letterSpacing: -0.5,
  },

  subtitle: {
    fontSize: 13,
    color: '#64748b',
    marginBottom: 20,
    lineHeight: 18,
    fontWeight: '500',
  },

  inputWrapper: {
    gap: 8,
  },

  inputLabel: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    color: '#475569',
    letterSpacing: 0.5,
  },

  numericInputField: {
    width: '100%',
    padding: 14,
    fontSize: 18,
    fontWeight: '800',
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    color: '#0f172a',
    backgroundColor: '#f8fafc',
  },

  buttonWrapper: {
    marginTop: 20,
  },

  primaryButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },

  disabledButton: {
    opacity: 0.6,
  },

  primaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },

  modalContent: {
    backgroundColor: '#ffffff',
    width: '100%',
    maxWidth: 340,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 10,
  },

  modalIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },

  successIconWrap: {
    backgroundColor: '#dcfce7',
  },

  errorIconWrap: {
    backgroundColor: '#fee2e2',
  },

  warningIconWrap: {
    backgroundColor: '#fef3c7',
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0f172a',
    textAlign: 'center',
    marginBottom: 8,
  },

  modalMessage: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },

  modalButton: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },

  successButton: {
    backgroundColor: '#2563eb',
  },

  errorButton: {
    backgroundColor: '#dc2626',
  },

  modalButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: 'bold',
  },
});
