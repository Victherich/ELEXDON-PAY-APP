





// import React, { useCallback, useEffect, useState } from 'react';
// import {
//   ActivityIndicator,
//   KeyboardAvoidingView,
//   Modal,
//   Platform,
//   Pressable,
//   ScrollView,
//   StyleSheet,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   View,
// } from 'react-native';
// import { Ionicons } from '@expo/vector-icons';
// import { useRouter } from 'expo-router';
// import { useApp } from '@/context/AppContext';

// type CablePlan = {
//   code: string;
//   label: string;
//   amount: number | string;
// };

// type PriceItem = {
//   id: string | number;
//   price: number | string;
// };

// type CableReceipt = {
//   id: string;
//   reference: string;
//   service: string;
//   recipient: string;
//   customer_name?: string;
//   bouquet_amount?: number;
//   service_fee?: number;
//   amount: number;
//   initial_balance: number;
//   final_balance: number;
//   status: string;
//   created_at: string;
// };

// type AppModalButton = {
//   text: string;
//   variant?: 'primary' | 'secondary' | 'danger';
//   onPress?: () => void | Promise<void>;
// };

// type AppModalState = {
//   visible: boolean;
//   title: string;
//   message: string;
//   icon: keyof typeof Ionicons.glyphMap;
//   iconColor: string;
//   buttons: AppModalButton[];
// };

// const CABLE_SERVICE_FEE_NAIRA = 100;

// const PROVIDERS: { id: string; name: string; accent: string }[] = [
//   { id: 'dstv', name: 'DSTV', accent: '#0284c7' },
//   { id: 'gotv', name: 'GOTV', accent: '#16a34a' },
//   { id: 'startimes', name: 'STARTIMES', accent: '#ea580c' },
// ];

// const parseAmount = (value: unknown): number => {
//   const parsed = Number.parseFloat(String(value ?? '0'));
//   return Number.isFinite(parsed) ? parsed : 0;
// };

// const formatNaira = (value: unknown): string =>
//   `₦${parseAmount(value).toLocaleString('en-NG', {
//     minimumFractionDigits: 2,
//     maximumFractionDigits: 2,
//   })}`;

// const safeJsonParse = (raw: string): Record<string, any> | null => {
//   try {
//     const parsed: unknown = JSON.parse(raw);
//     return parsed && typeof parsed === 'object'
//       ? (parsed as Record<string, any>)
//       : null;
//   } catch {
//     return null;
//   }
// };

// export default function PeyflexCableRechargeNative() {
//   const router = useRouter();
//   const { api_url, user, prices, fetchUserProfileById } = useApp() as {
//     api_url?: string;
//     user?: { id?: number | string; balance?: number | string };
//     prices?: PriceItem[];
//     fetchUserProfileById?: () => Promise<void> | void;
//   };

//   const userId = user?.id;
//   const userBalance = user?.balance;
//   const trimmedApiUrl = api_url ? String(api_url).replace(/\/+$/, '') : '';
//   const apiBaseUrl = trimmedApiUrl ? `${trimmedApiUrl}/peyflex` : '';

//   const [identifier, setIdentifier] = useState<string>('startimes');
//   const [plans, setPlans] = useState<CablePlan[]>([]);
//   const [selectedPlanCode, setSelectedPlanCode] = useState<string>('');
//   const [loadingPlans, setLoadingPlans] = useState<boolean>(false);

//   const [iuc, setIuc] = useState<string>('');
//   const [customerName, setCustomerName] = useState<string>('');
//   const [currentBouquet, setCurrentBouquet] = useState<string>('');
//   const [verifying, setVerifying] = useState<boolean>(false);

//   const [phone, setPhone] = useState<string>('');
//   const [balance, setBalance] = useState<number>(() => parseAmount(userBalance));
//   const [loadingWallet, setLoadingWallet] = useState<boolean>(false);
//   const [submitting, setSubmitting] = useState<boolean>(false);
//   const [lastReceipt, setLastReceipt] = useState<CableReceipt | null>(null);

//   const [appModal, setAppModal] = useState<AppModalState>({
//     visible: false,
//     title: '',
//     message: '',
//     icon: 'information-circle-outline',
//     iconColor: '#2563eb',
//     buttons: [{ text: 'OK', variant: 'primary' }],
//   });

//   useEffect(() => {
//     if (userBalance !== undefined && userBalance !== null) {
//       setBalance(parseAmount(userBalance));
//     }
//   }, [userBalance]);

//   const dynamicCableFee = prices?.find((p) => String(p.id) === '46')?.price;
//   const serviceFee =
//     dynamicCableFee !== undefined &&
//     dynamicCableFee !== null &&
//     !Number.isNaN(Number(dynamicCableFee))
//       ? Number(dynamicCableFee)
//       : CABLE_SERVICE_FEE_NAIRA;

//   const showModal = (
//     title: string,
//     message: string,
//     buttons: AppModalButton[] = [{ text: 'OK', variant: 'primary' }],
//     icon: keyof typeof Ionicons.glyphMap = 'information-circle-outline',
//     iconColor = '#2563eb'
//   ) => {
//     setAppModal({ visible: true, title, message, buttons, icon, iconColor });
//   };

//   const closeModal = () =>
//     setAppModal((current) => ({ ...current, visible: false }));

//   const handleModalButton = async (button: AppModalButton) => {
//     closeModal();
//     if (button.onPress) {
//       await button.onPress();
//     }
//   };

//   const loadWalletBalance = useCallback(async (): Promise<void> => {
//     if (!userId || !apiBaseUrl) return;
//     setLoadingWallet(true);
//     try {
//       const res = await fetch(
//         `${apiBaseUrl}/get_wallet_summary.php?userId=${encodeURIComponent(String(userId))}`,
//         { cache: 'no-store' }
//       );
//       const text = await res.text();
//       const data = safeJsonParse(text);
//       if (data?.success) {
//         setBalance(parseAmount(data.balance ?? 0));
//       }
//     } catch (err) {
//       console.error('Failed to load wallet balance:', err);
//     } finally {
//       setLoadingWallet(false);
//     }
//   }, [apiBaseUrl, userId]);

//   const loadCablePlans = useCallback(
//     async (providerId: string): Promise<void> => {
//       if (!providerId || !apiBaseUrl) return;
//       setLoadingPlans(true);
//       setPlans([]);
//       setSelectedPlanCode('');
//       try {
//         const res = await fetch(
//           `${apiBaseUrl}/get_cable_plans.php?identifier=${encodeURIComponent(providerId)}`,
//           { cache: 'no-store' }
//         );
//         const text = await res.text();
//         const data = safeJsonParse(text);
//         if (data?.success && Array.isArray(data.plans) && data.plans.length > 0) {
//           const normalized: CablePlan[] = data.plans.map((p: any, i: number) => ({
//             code: String(p.code ?? p.id ?? `plan-${i}`),
//             label: String(p.label ?? p.name ?? p.code ?? `Plan ${i + 1}`),
//             amount: p.amount ?? p.price ?? 0,
//           }));
//           setPlans(normalized);
//           setSelectedPlanCode(normalized[0].code);
//         }
//       } catch (err) {
//         console.error('Failed to load cable plans:', err);
//       } finally {
//         setLoadingPlans(false);
//       }
//     },
//     [apiBaseUrl]
//   );

//   useEffect(() => {
//     void loadWalletBalance();
//   }, [loadWalletBalance]);

//   useEffect(() => {
//     void loadCablePlans(identifier);
//   }, [identifier, loadCablePlans]);

//   const activePlan = plans.find((p) => p.code === selectedPlanCode) || null;
//   const planAmount = activePlan ? parseAmount(activePlan.amount) : 0;
//   const activeFee = activePlan && planAmount > 0 ? serviceFee : 0;
//   const totalDebit = activePlan && planAmount > 0 ? planAmount + activeFee : 0;
//   const cleanIuc = iuc.replace(/\s+/g, '');
//   const cleanPhone = phone.replace(/\D/g, '');

//   const handleProviderChange = (nextProvider: string): void => {
//     setIdentifier(nextProvider);
//     setCustomerName('');
//     setCurrentBouquet('');
//   };

//   const handleIucChange = (val: string): void => {
//     setIuc(val);
//     setCustomerName('');
//     setCurrentBouquet('');
//   };

//   const handleVerifyIuc = async (): Promise<void> => {
//     if (!cleanIuc || cleanIuc.length < 6) {
//       showModal(
//         'IUC Required',
//         'Enter a valid IUC / smartcard number first.',
//         [{ text: 'OK', variant: 'primary' }],
//         'alert-circle-outline',
//         '#d97706'
//       );
//       return;
//     }

//     if (!apiBaseUrl) {
//       showModal(
//         'Configuration Error',
//         'The API URL is not configured. Please try again later.',
//         [{ text: 'OK', variant: 'primary' }],
//         'alert-circle-outline',
//         '#dc2626'
//       );
//       return;
//     }

//     setVerifying(true);
//     setCustomerName('');
//     setCurrentBouquet('');
//     try {
//       const params = new URLSearchParams({
//         identifier,
//         iuc: cleanIuc,
//       });

//       const res = await fetch(`${apiBaseUrl}/verify_cable_iuc.php?${params.toString()}`, {
//         cache: 'no-store',
//       });
//       const text = await res.text();
//       const data = safeJsonParse(text);

//       if (!data) {
//         throw new Error('The server returned an invalid response.');
//       }

//       if (!res.ok || !data.success) {
//         throw new Error(data.error || 'IUC verification failed.');
//       }

//       const resolvedName = String(data.customer_name || 'Verified Decoder');
//       setCustomerName(resolvedName);
//       setCurrentBouquet(data.current_bouquet ? String(data.current_bouquet) : '');

//       showModal(
//         'IUC Verified',
//         resolvedName,
//         [{ text: 'OK', variant: 'primary' }],
//         'checkmark-circle-outline',
//         '#16a34a'
//       );
//     } catch (err: unknown) {
//       const message =
//         err instanceof Error ? err.message : 'Unable to verify IUC number.';
//       showModal(
//         'Verification Failed',
//         message,
//         [{ text: 'OK', variant: 'primary' }],
//         'close-circle-outline',
//         '#dc2626'
//       );
//     } finally {
//       setVerifying(false);
//     }
//   };

//   const validateForm = (): string | null => {
//     if (!userId) {
//       return 'User session missing. Please sign in again.';
//     }
//     if (!identifier) {
//       return 'Select a cable TV provider.';
//     }
//     if (!cleanIuc || cleanIuc.length < 6) {
//       return 'Enter a valid IUC / smartcard number.';
//     }
//     if (!customerName) {
//       return 'Verify the IUC number before subscribing.';
//     }
//     if (!activePlan || !activePlan.code) {
//       return 'Select a cable subscription plan.';
//     }
//     if (cleanPhone.length !== 11) {
//       return 'Enter a valid 11-digit phone number.';
//     }
//     if (planAmount <= 0) {
//       return 'Invalid subscription amount.';
//     }
//     if (totalDebit > balance) {
//       return `Insufficient wallet balance. You need ${formatNaira(totalDebit)} (${formatNaira(planAmount)} plan + ${formatNaira(activeFee)} fee).`;
//     }
//     return null;
//   };

//   const handleCablePurchase = async (): Promise<void> => {
//     const validationError = validateForm();
//     if (validationError) {
//       showModal(
//         'Check Details',
//         validationError,
//         [{ text: 'OK', variant: 'primary' }],
//         'alert-circle-outline',
//         '#d97706'
//       );
//       return;
//     }

//     if (!apiBaseUrl || !activePlan) {
//       showModal(
//         'Configuration Error',
//         'Missing API configuration or selected plan.',
//         [{ text: 'OK', variant: 'primary' }],
//         'alert-circle-outline',
//         '#dc2626'
//       );
//       return;
//     }

//     setSubmitting(true);
//     try {
//       const response = await fetch(`${apiBaseUrl}/purchase_cable.php`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           userId: Number(userId),
//           identifier,
//           plan: activePlan.code,
//           plan_label: activePlan.label,
//           iuc: cleanIuc,
//           phone: cleanPhone,
//           amount: planAmount,
//           service_fee: activeFee,
//           total_amount: totalDebit,
//           customer_name: customerName,
//         }),
//       });

//       const text = await response.text();
//       const result = safeJsonParse(text);

//       if (!result) {
//         throw new Error('The server returned an invalid response.');
//       }

//       if (!response.ok || !result.success) {
//         throw new Error(result.error || 'Cable TV subscription failed.');
//       }

//       const previousBalance = balance;
//       const updatedBalance =
//         typeof result.new_balance === 'number' && Number.isFinite(result.new_balance)
//           ? result.new_balance
//           : Math.max(0, previousBalance - totalDebit);

//       setBalance(updatedBalance);

//       if (typeof fetchUserProfileById === 'function') {
//         await fetchUserProfileById();
//       }

//       const txRecord: CableReceipt = result.transaction ?? {
//         id: Date.now().toString(),
//         reference: String(result.reference || Date.now()),
//         service: `${identifier.toUpperCase()} Cable (${activePlan.label})`,
//         recipient: cleanIuc,
//         customer_name: customerName,
//         bouquet_amount: planAmount,
//         service_fee: activeFee,
//         amount: totalDebit,
//         initial_balance: previousBalance,
//         final_balance: updatedBalance,
//         status: 'success',
//         created_at: new Date().toISOString(),
//       };

//       setLastReceipt(txRecord);

//       showModal(
//         'Subscription Active',
//         `${activePlan.label} applied to IUC ${cleanIuc} (Total charged: ${formatNaira(totalDebit)})`,
//         [{ text: 'OK', variant: 'primary' }],
//         'checkmark-circle-outline',
//         '#16a34a'
//       );
//     } catch (err: unknown) {
//       const message =
//         err instanceof Error
//           ? err.message
//           : 'Unable to process cable recharge right now.';
//       showModal(
//         'Subscription Failed',
//         message,
//         [{ text: 'OK', variant: 'primary' }],
//         'close-circle-outline',
//         '#dc2626'
//       );
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleBackToHome = (): void => {
//     router.replace('/(tabs)/home');
//   };

//   return (
//     <View style={styles.safeArea}>
//       <KeyboardAvoidingView
//         style={styles.flex}
//         behavior={Platform.OS === 'ios' ? 'padding' : undefined}
//       >
//         <ScrollView
//           style={styles.page}
//           contentContainerStyle={styles.scrollContent}
//           keyboardShouldPersistTaps="handled"
//           nestedScrollEnabled
//           showsVerticalScrollIndicator={false}
//         >
//           <View style={styles.card}>
//             <View style={styles.headerRow}>
//               <Text style={styles.title}>Cable TV Subscription</Text>
//               <TouchableOpacity
//                 activeOpacity={0.75}
//                 onPress={() => {
//                   void loadWalletBalance();
//                 }}
//                 style={styles.balanceBadge}
//               >
//                 <Text style={styles.balanceText}>
//                   {loadingWallet ? 'Loading...' : `Wallet: ${formatNaira(balance)}`}
//                 </Text>
//               </TouchableOpacity>
//             </View>

//             <View style={styles.fieldGroup}>
//               <Text style={styles.label}>Cable Provider</Text>
//               <View style={styles.providerGrid}>
//                 {PROVIDERS.map((prov) => {
//                   const active = identifier === prov.id;
//                   return (
//                     <TouchableOpacity
//                       key={prov.id}
//                       activeOpacity={0.8}
//                       disabled={submitting || verifying}
//                       onPress={() => handleProviderChange(prov.id)}
//                       style={[
//                         styles.providerButton,
//                         {
//                           borderColor: active ? prov.accent : '#cbd5e1',
//                           backgroundColor: active ? prov.accent : '#ffffff',
//                         },
//                       ]}
//                     >
//                       <Text
//                         style={[
//                           styles.providerButtonText,
//                           active && styles.providerButtonTextActive,
//                         ]}
//                       >
//                         {prov.name}
//                       </Text>
//                     </TouchableOpacity>
//                   );
//                 })}
//               </View>
//             </View>

//             <View style={styles.fieldGroup}>
//               <Text style={styles.label}>IUC / Smartcard Number</Text>
//               <View style={styles.iucRow}>
//                 <TextInput
//                   style={[styles.input, styles.iucInput]}
//                   keyboardType="number-pad"
//                   placeholder="Enter IUC / Smartcard number"
//                   placeholderTextColor="#94a3b8"
//                   value={iuc}
//                   onChangeText={handleIucChange}
//                   editable={!submitting && !verifying}
//                 />
//                 <TouchableOpacity
//                   activeOpacity={0.8}
//                   disabled={verifying || submitting}
//                   onPress={() => {
//                     void handleVerifyIuc();
//                   }}
//                   style={[
//                     styles.verifyButton,
//                     (verifying || submitting) && styles.buttonDisabled,
//                   ]}
//                 >
//                   {verifying ? (
//                     <ActivityIndicator size="small" color="#ffffff" />
//                   ) : (
//                     <Text style={styles.verifyButtonText}>Verify IUC</Text>
//                   )}
//                 </TouchableOpacity>
//               </View>
//               {customerName ? (
//                 <View style={styles.verifiedBox}>
//                   <Text style={styles.verifiedText}>
//                     Customer: {customerName}
//                     {currentBouquet ? ` • Current: ${currentBouquet}` : ''}
//                   </Text>
//                 </View>
//               ) : null}
//             </View>

//             <View style={styles.fieldGroup}>
//               <Text style={styles.label}>Select Bouquet / Plan</Text>
//               {loadingPlans ? (
//                 <View style={styles.loadingPlansRow}>
//                   <ActivityIndicator size="small" color="#2563eb" />
//                   <Text style={styles.helperText}>Loading bouquets...</Text>
//                 </View>
//               ) : plans.length === 0 ? (
//                 <Text style={styles.helperText}>No bouquets available for this provider.</Text>
//               ) : (
//                 <ScrollView
//                   style={styles.planList}
//                   contentContainerStyle={styles.planListContent}
//                   nestedScrollEnabled
//                   keyboardShouldPersistTaps="handled"
//                 >
//                   {plans.map((p, idx) => {
//                     const isSelected = p.code === selectedPlanCode;
//                     return (
//                       <TouchableOpacity
//                         key={`${p.code}-${idx}`}
//                         activeOpacity={0.75}
//                         disabled={submitting}
//                         onPress={() => setSelectedPlanCode(p.code)}
//                         style={[
//                           styles.planOption,
//                           isSelected && styles.planOptionSelected,
//                         ]}
//                       >
//                         <Text
//                           style={[
//                             styles.planLabel,
//                             isSelected && styles.planLabelSelected,
//                           ]}
//                           numberOfLines={1}
//                         >
//                           {p.label}
//                         </Text>
//                         <Text
//                           style={[
//                             styles.planPrice,
//                             isSelected && styles.planPriceSelected,
//                           ]}
//                         >
//                           {formatNaira(p.amount)}
//                         </Text>
//                       </TouchableOpacity>
//                     );
//                   })}
//                 </ScrollView>
//               )}
//             </View>

//             <View style={styles.fieldGroup}>
//               <Text style={styles.label}>Phone Number (11 digits)</Text>
//               <TextInput
//                 style={styles.input}
//                 keyboardType="phone-pad"
//                 maxLength={11}
//                 placeholder="08144216361"
//                 placeholderTextColor="#94a3b8"
//                 value={phone}
//                 onChangeText={(val: string) =>
//                   setPhone(val.replace(/\D/g, '').slice(0, 11))
//                 }
//                 editable={!submitting}
//               />
//             </View>

//             {activePlan && planAmount > 0 && (
//               <View style={styles.breakdownBox}>
//                 <View style={styles.breakdownLine}>
//                   <Text style={styles.breakdownText}>Bouquet Price</Text>
//                   <Text style={styles.breakdownText}>{formatNaira(planAmount)}</Text>
//                 </View>
//                 <View style={styles.breakdownLine}>
//                   <Text style={styles.breakdownText}>Service Fee</Text>
//                   <Text style={styles.breakdownText}>{formatNaira(activeFee)}</Text>
//                 </View>
//                 <View style={styles.breakdownLine}>
//                   <Text style={styles.breakdownBold}>Total Wallet Charge</Text>
//                   <Text style={styles.breakdownBold}>{formatNaira(totalDebit)}</Text>
//                 </View>
//               </View>
//             )}

//             <TouchableOpacity
//               activeOpacity={0.85}
//               disabled={submitting || !activePlan || !customerName}
//               onPress={() => {
//                 void handleCablePurchase();
//               }}
//               style={[
//                 styles.submitButton,
//                 (submitting || !activePlan || !customerName) &&
//                   styles.submitButtonDisabled,
//               ]}
//             >
//               {submitting ? (
//                 <View style={styles.loadingRow}>
//                   <ActivityIndicator size="small" color="#ffffff" />
//                   <Text style={styles.submitButtonText}>Processing Subscription...</Text>
//                 </View>
//               ) : (
//                 <Text style={styles.submitButtonText}>
//                   {`Subscribe Cable${activePlan ? ` (${formatNaira(totalDebit)})` : ''}`}
//                 </Text>
//               )}
//             </TouchableOpacity>

//             {lastReceipt && (
//               <View style={styles.receiptBox}>
//                 <View style={styles.receiptLine}>
//                   <Text style={styles.receiptBold}>Service</Text>
//                   <Text style={styles.receiptValue}>{lastReceipt.service}</Text>
//                 </View>
//                 {lastReceipt.customer_name ? (
//                   <View style={styles.receiptLine}>
//                     <Text style={styles.receiptBold}>Customer</Text>
//                     <Text style={styles.receiptValue}>{lastReceipt.customer_name}</Text>
//                   </View>
//                 ) : null}
//                 <View style={styles.receiptLine}>
//                   <Text style={styles.receiptBold}>IUC</Text>
//                   <Text style={styles.receiptValue}>{lastReceipt.recipient}</Text>
//                 </View>
//                 {lastReceipt.bouquet_amount !== undefined ? (
//                   <View style={styles.receiptLine}>
//                     <Text style={styles.receiptBold}>Bouquet Amount</Text>
//                     <Text style={styles.receiptValue}>
//                       {formatNaira(lastReceipt.bouquet_amount)}
//                     </Text>
//                   </View>
//                 ) : null}
//                 {lastReceipt.service_fee !== undefined ? (
//                   <View style={styles.receiptLine}>
//                     <Text style={styles.receiptBold}>Service Fee</Text>
//                     <Text style={styles.receiptValue}>
//                       {formatNaira(lastReceipt.service_fee)}
//                     </Text>
//                   </View>
//                 ) : null}
//                 <View style={styles.receiptLine}>
//                   <Text style={styles.receiptBold}>Total Charged</Text>
//                   <Text style={styles.receiptValue}>
//                     {formatNaira(lastReceipt.amount)}
//                   </Text>
//                 </View>
//                 <View style={styles.receiptLine}>
//                   <Text style={styles.receiptBold}>New Balance</Text>
//                   <Text style={styles.receiptValue}>
//                     {formatNaira(lastReceipt.final_balance)}
//                   </Text>
//                 </View>
//                 <View style={styles.receiptLine}>
//                   <Text style={styles.receiptBold}>Reference</Text>
//                   <Text style={styles.receiptValue}>{lastReceipt.reference}</Text>
//                 </View>
//               </View>
//             )}

//             <Pressable onPress={handleBackToHome} style={styles.backButton}>
//               <Ionicons name="arrow-back" size={22} color="#0B1B48" />
//               <Text style={styles.backButtonText}>Back to Dashboard</Text>
//             </Pressable>
//           </View>
//         </ScrollView>
//       </KeyboardAvoidingView>

//       <Modal
//         visible={appModal.visible}
//         transparent
//         animationType="fade"
//         statusBarTranslucent
//         onRequestClose={closeModal}
//       >
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalCard}>
//             <View
//               style={[
//                 styles.modalIconWrap,
//                 { backgroundColor: `${appModal.iconColor}18` },
//               ]}
//             >
//               <Ionicons name={appModal.icon} size={30} color={appModal.iconColor} />
//             </View>
//             <Text style={styles.modalTitle}>{appModal.title}</Text>
//             <Text style={styles.modalMessage}>{appModal.message}</Text>
//             <View style={styles.modalButtonsRow}>
//               {appModal.buttons.map((button, index) => (
//                 <TouchableOpacity
//                   key={`${button.text}-${index}`}
//                   activeOpacity={0.85}
//                   style={[
//                     styles.modalButton,
//                     button.variant === 'secondary' && styles.modalButtonSecondary,
//                     button.variant === 'danger' && styles.modalButtonDanger,
//                     button.variant !== 'secondary' &&
//                       button.variant !== 'danger' &&
//                       styles.modalButtonPrimary,
//                   ]}
//                   onPress={() => {
//                     void handleModalButton(button);
//                   }}
//                 >
//                   <Text
//                     style={[
//                       styles.modalButtonText,
//                       button.variant === 'secondary' &&
//                         styles.modalButtonSecondaryText,
//                     ]}
//                   >
//                     {button.text}
//                   </Text>
//                 </TouchableOpacity>
//               ))}
//             </View>
//           </View>
//         </View>
//       </Modal>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   flex: {
//     flex: 1,
//   },
//   safeArea: {
//     flex: 1,
//     backgroundColor: '#f8fafc',
//   },
//   page: {
//     flex: 1,
//     backgroundColor: '#f8fafc',
//   },
//   scrollContent: {
//     padding: 12,
//     paddingTop: 40,
//     paddingBottom: 60,
//     gap: 10,
//     maxWidth: 820,
//     width: '100%',
//     alignSelf: 'center',
//   },
//   card: {
//     backgroundColor: '#ffffff',
//     borderColor: '#e2e8f0',
//     borderRadius: 10,
//     padding: 12,
//     gap: 12,
//   },
//   headerRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     gap: 10,
//     flexWrap: 'wrap',
//   },
//   title: {
//     fontSize: 16,
//     fontWeight: '700',
//     color: '#2563eb',
//   },
//   balanceBadge: {
//     backgroundColor: '#eff6ff',
//     borderWidth: 1,
//     borderColor: '#bfdbfe',
//     paddingHorizontal: 10,
//     paddingVertical: 5,
//     borderRadius: 6,
//   },
//   balanceText: {
//     color: '#1d4ed8',
//     fontSize: 12,
//     fontWeight: '700',
//   },
//   fieldGroup: {
//     gap: 6,
//   },
//   label: {
//     fontSize: 12,
//     fontWeight: '600',
//     color: '#334155',
//   },
//   providerGrid: {
//     flexDirection: 'row',
//     gap: 8,
//   },
//   providerButton: {
//     flex: 1,
//     paddingVertical: 11,
//     paddingHorizontal: 8,
//     borderRadius: 6,
//     borderWidth: 1,
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   providerButtonText: {
//     fontSize: 12,
//     fontWeight: '700',
//     color: '#0f172a',
//   },
//   providerButtonTextActive: {
//     color: '#ffffff',
//   },
//   iucRow: {
//     flexDirection: 'row',
//     gap: 8,
//     alignItems: 'center',
//   },
//   input: {
//     paddingVertical: 10,
//     paddingHorizontal: 12,
//     borderWidth: 1,
//     borderColor: '#cbd5e1',
//     borderRadius: 6,
//     fontSize: 13,
//     color: '#0f172a',
//     backgroundColor: '#ffffff',
//   },
//   iucInput: {
//     flex: 1,
//   },
//   verifyButton: {
//     paddingVertical: 10,
//     paddingHorizontal: 12,
//     borderRadius: 6,
//     borderWidth: 1,
//     borderColor: '#0284c7',
//     backgroundColor: '#0284c7',
//     justifyContent: 'center',
//     alignItems: 'center',
//     minWidth: 96,
//   },
//   verifyButtonText: {
//     color: '#ffffff',
//     fontSize: 12,
//     fontWeight: '700',
//   },
//   buttonDisabled: {
//     backgroundColor: '#94a3b8',
//     borderColor: '#94a3b8',
//   },
//   verifiedBox: {
//     padding: 10,
//     borderRadius: 6,
//     borderWidth: 1,
//     borderColor: '#bae6fd',
//     backgroundColor: '#f0f9ff',
//   },
//   verifiedText: {
//     color: '#0369a1',
//     fontSize: 12,
//     fontWeight: '600',
//   },
//   loadingPlansRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 8,
//     paddingVertical: 6,
//   },
//   helperText: {
//     fontSize: 11,
//     color: '#64748b',
//   },
//   planList: {
//     maxHeight: 210,
//     borderWidth: 1,
//     borderColor: '#e2e8f0',
//     borderRadius: 8,
//     backgroundColor: '#f8fafc',
//   },
//   planListContent: {
//     padding: 6,
//     gap: 6,
//   },
//   planOption: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     gap: 10,
//     paddingVertical: 10,
//     paddingHorizontal: 12,
//     borderRadius: 6,
//     borderWidth: 1,
//     borderColor: '#cbd5e1',
//     backgroundColor: '#ffffff',
//   },
//   planOptionSelected: {
//     borderColor: '#2563eb',
//     backgroundColor: '#eff6ff',
//   },
//   planLabel: {
//     flex: 1,
//     fontSize: 12,
//     fontWeight: '600',
//     color: '#1e293b',
//   },
//   planLabelSelected: {
//     color: '#1d4ed8',
//     fontWeight: '700',
//   },
//   planPrice: {
//     fontSize: 12,
//     fontWeight: '700',
//     color: '#0f172a',
//   },
//   planPriceSelected: {
//     color: '#1d4ed8',
//   },
//   breakdownBox: {
//     padding: 10,
//     borderRadius: 6,
//     borderWidth: 1,
//     borderColor: '#e2e8f0',
//     backgroundColor: '#f8fafc',
//     gap: 4,
//   },
//   breakdownLine: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     gap: 10,
//   },
//   breakdownText: {
//     fontSize: 12,
//     fontWeight: '500',
//     color: '#334155',
//   },
//   breakdownBold: {
//     fontSize: 12,
//     fontWeight: '700',
//     color: '#0f172a',
//   },
//   submitButton: {
//     width: '100%',
//     paddingVertical: 12,
//     paddingHorizontal: 14,
//     borderRadius: 6,
//     backgroundColor: '#2563eb',
//     alignItems: 'center',
//     justifyContent: 'center',
//     marginTop: 2,
//   },
//   submitButtonDisabled: {
//     backgroundColor: '#94a3b8',
//   },
//   submitButtonText: {
//     color: '#ffffff',
//     fontSize: 13,
//     fontWeight: '700',
//   },
//   loadingRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 8,
//   },
//   receiptBox: {
//     padding: 10,
//     borderRadius: 6,
//     borderWidth: 1,
//     borderColor: '#86efac',
//     backgroundColor: '#f0fdf4',
//     gap: 4,
//   },
//   receiptLine: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     gap: 10,
//   },
//   receiptBold: {
//     fontSize: 12,
//     fontWeight: '700',
//     color: '#14532d',
//   },
//   receiptValue: {
//     fontSize: 12,
//     color: '#14532d',
//   },
//   backButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     gap: 8,
//     paddingVertical: 10,
//     paddingHorizontal: 14,
//     borderRadius: 10,
//     backgroundColor: '#F1F5F9',
//     marginTop: 4,
//   },
//   backButtonText: {
//     fontSize: 15,
//     fontWeight: '600',
//     color: '#0B1B48',
//     textAlign: 'center',
//   },
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: 'rgba(15, 23, 42, 0.58)',
//     alignItems: 'center',
//     justifyContent: 'center',
//     padding: 22,
//   },
//   modalCard: {
//     width: '100%',
//     maxWidth: 420,
//     backgroundColor: '#ffffff',
//     borderRadius: 18,
//     padding: 22,
//     alignItems: 'center',
//     elevation: 12,
//   },
//   modalIconWrap: {
//     width: 58,
//     height: 58,
//     borderRadius: 29,
//     alignItems: 'center',
//     justifyContent: 'center',
//     marginBottom: 14,
//   },
//   modalTitle: {
//     fontSize: 18,
//     fontWeight: '800',
//     color: '#0f172a',
//     textAlign: 'center',
//     marginBottom: 8,
//   },
//   modalMessage: {
//     fontSize: 14,
//     lineHeight: 21,
//     color: '#475569',
//     textAlign: 'center',
//     marginBottom: 20,
//   },
//   modalButtonsRow: {
//     flexDirection: 'row',
//     width: '100%',
//     gap: 10,
//   },
//   modalButton: {
//     flex: 1,
//     minHeight: 46,
//     borderRadius: 10,
//     alignItems: 'center',
//     justifyContent: 'center',
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//   },
//   modalButtonPrimary: {
//     backgroundColor: '#2563eb',
//   },
//   modalButtonSecondary: {
//     backgroundColor: '#f1f5f9',
//     borderWidth: 1,
//     borderColor: '#e2e8f0',
//   },
//   modalButtonDanger: {
//     backgroundColor: '#dc2626',
//   },
//   modalButtonText: {
//     fontSize: 13,
//     fontWeight: '700',
//     color: '#ffffff',
//     textAlign: 'center',
//   },
//   modalButtonSecondaryText: {
//     color: '#334155',
//   },
// });





import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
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

type CableProvider = {
  identifier: string;
  name: string;
};

type CablePlan = {
  code: string;
  label: string;
  amount: number | string;
};

type PriceItem = {
  id: string | number;
  price: number | string;
};

type CableReceipt = {
  id: string;
  reference: string;
  service: string;
  recipient: string;
  customer_name?: string;
  bouquet_amount?: number;
  service_fee?: number;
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

const CABLE_SERVICE_FEE_NAIRA = 100;

const parseAmount = (value: unknown): number => {
  const parsed = Number.parseFloat(String(value ?? '0'));
  return Number.isFinite(parsed) ? parsed : 0;
};

const formatNaira = (value: unknown): string =>
  `₦${parseAmount(value).toLocaleString('en-NG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const safeJsonParse = (raw: string): Record<string, any> | null => {
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, any>)
      : null;
  } catch {
    return null;
  }
};

export default function PeyflexCableRechargeNative() {
  const router = useRouter();
  const { api_url, user, prices, fetchUserProfileById } = useApp() as {
    api_url?: string;
    user?: { id?: number | string; balance?: number | string };
    prices?: PriceItem[];
    fetchUserProfileById?: () => Promise<void> | void;
  };

  const userId = user?.id;
  const userBalance = user?.balance;
  const trimmedApiUrl = api_url ? String(api_url).replace(/\/+$/, '') : '';
  const apiBaseUrl = trimmedApiUrl ? `${trimmedApiUrl}/peyflex` : '';

  const [providers, setProviders] = useState<CableProvider[]>([]);
  const [loadingProviders, setLoadingProviders] = useState<boolean>(false);
  const [providersError, setProvidersError] = useState<string>('');

  const [identifier, setIdentifier] = useState<string>('');
  const [plans, setPlans] = useState<CablePlan[]>([]);
  const [selectedPlanCode, setSelectedPlanCode] = useState<string>('');
  const [loadingPlans, setLoadingPlans] = useState<boolean>(false);
  const [plansError, setPlansError] = useState<string>('');

  const [iuc, setIuc] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [currentBouquet, setCurrentBouquet] = useState<string>('');
  const [verifying, setVerifying] = useState<boolean>(false);

  const [phone, setPhone] = useState<string>('');
  const [balance, setBalance] = useState<number>(() => parseAmount(userBalance));
  const [loadingWallet, setLoadingWallet] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [lastReceipt, setLastReceipt] = useState<CableReceipt | null>(null);

  const [appModal, setAppModal] = useState<AppModalState>({
    visible: false,
    title: '',
    message: '',
    icon: 'information-circle-outline',
    iconColor: '#2563eb',
    buttons: [{ text: 'OK', variant: 'primary' }],
  });

  const plansRequestRef = useRef<number>(0);

  useEffect(() => {
    if (userBalance !== undefined && userBalance !== null) {
      setBalance(parseAmount(userBalance));
    }
  }, [userBalance]);

  const dynamicCableFee = prices?.find((p) => String(p.id) === '46')?.price;
  const serviceFee =
    dynamicCableFee !== undefined &&
    dynamicCableFee !== null &&
    !Number.isNaN(Number(dynamicCableFee))
      ? Number(dynamicCableFee)
      : CABLE_SERVICE_FEE_NAIRA;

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

  const loadWalletBalance = useCallback(async (): Promise<void> => {
    if (!userId || !apiBaseUrl) return;
    setLoadingWallet(true);
    try {
      const res = await fetch(
        `${apiBaseUrl}/get_wallet_summary.php?userId=${encodeURIComponent(String(userId))}&_t=${Date.now()}`,
        { cache: 'no-store' }
      );
      const text = await res.text();
      const data = safeJsonParse(text);
      if (data?.success) {
        setBalance(parseAmount(data.balance ?? 0));
      }
    } catch (err) {
      console.error('Failed to load wallet balance:', err);
    } finally {
      setLoadingWallet(false);
    }
  }, [apiBaseUrl, userId]);

  const loadCableProviders = useCallback(async (): Promise<void> => {
    if (!apiBaseUrl) return;
    setLoadingProviders(true);
    setProvidersError('');
    setProviders([]);
    setIdentifier('');
    setPlans([]);
    setSelectedPlanCode('');
    setPlansError('');
    try {
      const res = await fetch(`${apiBaseUrl}/get_cable_providers.php?_t=${Date.now()}`, {
        cache: 'no-store',
      });
      const text = await res.text();
      const data = safeJsonParse(text);

      if (
        !res.ok ||
        !data?.success ||
        !Array.isArray(data.providers) ||
        data.providers.length === 0
      ) {
        throw new Error(data?.error || 'Failed to load live cable providers.');
      }

      const normalized: CableProvider[] = data.providers.map((p: any) => ({
        identifier: String(p.identifier ?? p.id ?? ''),
        name: String(p.name ?? p.identifier ?? '').toUpperCase(),
      })).filter((p: CableProvider) => p.identifier !== '');

      if (normalized.length === 0) {
        throw new Error('Failed to load live cable providers.');
      }

      setProviders(normalized);
      setIdentifier(normalized[0].identifier);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to load cable providers right now.';
      setProvidersError(message);
    } finally {
      setLoadingProviders(false);
    }
  }, [apiBaseUrl]);

  const loadCablePlans = useCallback(
    async (providerId: string): Promise<void> => {
      if (!providerId || !apiBaseUrl) return;
      const requestId = ++plansRequestRef.current;

      setLoadingPlans(true);
      setPlansError('');
      setPlans([]);
      setSelectedPlanCode('');
      try {
        const res = await fetch(
          `${apiBaseUrl}/get_cable_plans.php?identifier=${encodeURIComponent(providerId)}&_t=${Date.now()}`,
          { cache: 'no-store' }
        );
        const text = await res.text();
        const data = safeJsonParse(text);

        if (requestId !== plansRequestRef.current) return;

        if (
          !res.ok ||
          !data?.success ||
          !Array.isArray(data.plans) ||
          data.plans.length === 0
        ) {
          throw new Error(
            data?.error || `Failed to load live ${providerId.toUpperCase()} plans.`
          );
        }

        const normalized: CablePlan[] = data.plans.map((p: any, i: number) => ({
          code: String(p.code ?? p.id ?? `plan-${i}`),
          label: String(p.label ?? p.name ?? p.code ?? `Plan ${i + 1}`),
          amount: p.amount ?? p.price ?? 0,
        }));

        setPlans(normalized);
        setSelectedPlanCode(normalized[0].code);
      } catch (err: unknown) {
        if (requestId !== plansRequestRef.current) return;
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to load live cable plans right now.';
        setPlansError(message);
      } finally {
        if (requestId === plansRequestRef.current) {
          setLoadingPlans(false);
        }
      }
    },
    [apiBaseUrl]
  );

  useEffect(() => {
    void loadWalletBalance();
  }, [loadWalletBalance]);

  useEffect(() => {
    void loadCableProviders();
  }, [loadCableProviders]);

  useEffect(() => {
    if (identifier) {
      void loadCablePlans(identifier);
    }
  }, [identifier, loadCablePlans]);

  const activePlan = plans.find((p) => p.code === selectedPlanCode) || null;
  const planAmount = activePlan ? parseAmount(activePlan.amount) : 0;
  const activeFee = activePlan && planAmount > 0 ? serviceFee : 0;
  const totalDebit = activePlan && planAmount > 0 ? planAmount + activeFee : 0;
  const cleanIuc = iuc.replace(/\s+/g, '');
  const cleanPhone = phone.replace(/\D/g, '');

  const handleProviderChange = (nextProvider: string): void => {
    if (nextProvider === identifier) return;
    plansRequestRef.current += 1;
    setPlans([]);
    setSelectedPlanCode('');
    setPlansError('');
    setLoadingPlans(true);
    setCustomerName('');
    setCurrentBouquet('');
    setIdentifier(nextProvider);
  };

  const handleIucChange = (val: string): void => {
    setIuc(val);
    setCustomerName('');
    setCurrentBouquet('');
  };

  const handleVerifyIuc = async (): Promise<void> => {
    if (!identifier) {
      showModal(
        'Provider Required',
        'Select a cable TV provider first.',
        [{ text: 'OK', variant: 'primary' }],
        'alert-circle-outline',
        '#d97706'
      );
      return;
    }

    if (!cleanIuc || cleanIuc.length < 6) {
      showModal(
        'IUC Required',
        'Enter a valid IUC / smartcard number first.',
        [{ text: 'OK', variant: 'primary' }],
        'alert-circle-outline',
        '#d97706'
      );
      return;
    }

    if (!apiBaseUrl) {
      showModal(
        'Configuration Error',
        'The API URL is not configured. Please try again later.',
        [{ text: 'OK', variant: 'primary' }],
        'alert-circle-outline',
        '#dc2626'
      );
      return;
    }

    setVerifying(true);
    setCustomerName('');
    setCurrentBouquet('');
    try {
      const params = new URLSearchParams({
        identifier,
        iuc: cleanIuc,
      });

      const res = await fetch(
        `${apiBaseUrl}/verify_cable_iuc.php?${params.toString()}&_t=${Date.now()}`,
        { cache: 'no-store' }
      );
      const text = await res.text();
      const data = safeJsonParse(text);

      if (!data) {
        throw new Error('The server returned an invalid response.');
      }

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'IUC verification failed.');
      }

      const resolvedName = String(data.customer_name || 'Verified Decoder');
      setCustomerName(resolvedName);
      setCurrentBouquet(data.current_bouquet ? String(data.current_bouquet) : '');

      showModal(
        'IUC Verified',
        resolvedName,
        [{ text: 'OK', variant: 'primary' }],
        'checkmark-circle-outline',
        '#16a34a'
      );
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to verify IUC number.';
      showModal(
        'Verification Failed',
        message,
        [{ text: 'OK', variant: 'primary' }],
        'close-circle-outline',
        '#dc2626'
      );
    } finally {
      setVerifying(false);
    }
  };

  const validateForm = (): string | null => {
    if (!userId) {
      return 'User session missing. Please sign in again.';
    }
    if (!identifier) {
      return 'Select a cable TV provider.';
    }
    if (!cleanIuc || cleanIuc.length < 6) {
      return 'Enter a valid IUC / smartcard number.';
    }
    if (!customerName) {
      return 'Verify the IUC number before subscribing.';
    }
    if (!activePlan || !activePlan.code) {
      return 'Select a cable subscription plan.';
    }
    if (cleanPhone.length !== 11) {
      return 'Enter a valid 11-digit phone number.';
    }
    if (planAmount <= 0) {
      return 'Invalid subscription amount.';
    }
    if (totalDebit > balance) {
      return `Insufficient wallet balance. You need ${formatNaira(totalDebit)} (${formatNaira(planAmount)} plan + ${formatNaira(activeFee)} fee).`;
    }
    return null;
  };

  const handleCablePurchase = async (): Promise<void> => {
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

    if (!apiBaseUrl || !activePlan) {
      showModal(
        'Configuration Error',
        'Missing API configuration or selected plan.',
        [{ text: 'OK', variant: 'primary' }],
        'alert-circle-outline',
        '#dc2626'
      );
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${apiBaseUrl}/purchase_cable.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: Number(userId),
          identifier,
          plan: activePlan.code,
          plan_label: activePlan.label,
          iuc: cleanIuc,
          phone: cleanPhone,
          amount: planAmount,
          service_fee: activeFee,
          total_amount: totalDebit,
          customer_name: customerName,
        }),
      });

      const text = await response.text();
      const result = safeJsonParse(text);

      if (!result) {
        throw new Error('The server returned an invalid response.');
      }

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Cable TV subscription failed.');
      }

      const previousBalance = balance;
      const updatedBalance =
        typeof result.new_balance === 'number' && Number.isFinite(result.new_balance)
          ? result.new_balance
          : Math.max(0, previousBalance - totalDebit);

      setBalance(updatedBalance);

      if (typeof fetchUserProfileById === 'function') {
        await fetchUserProfileById();
      }

      const txRecord: CableReceipt = result.transaction ?? {
        id: Date.now().toString(),
        reference: String(result.reference || Date.now()),
        service: `${identifier.toUpperCase()} Cable (${activePlan.label})`,
        recipient: cleanIuc,
        customer_name: customerName,
        bouquet_amount: planAmount,
        service_fee: activeFee,
        amount: totalDebit,
        initial_balance: previousBalance,
        final_balance: updatedBalance,
        status: 'success',
        created_at: new Date().toISOString(),
      };

      setLastReceipt(txRecord);

      showModal(
        'Subscription Active',
        `${activePlan.label} applied to IUC ${cleanIuc} (Total charged: ${formatNaira(totalDebit)})`,
        [{ text: 'OK', variant: 'primary' }],
        'checkmark-circle-outline',
        '#16a34a'
      );
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to process cable recharge right now.';
      showModal(
        'Subscription Failed',
        message,
        [{ text: 'OK', variant: 'primary' }],
        'close-circle-outline',
        '#dc2626'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleBackToHome = (): void => {
    router.replace('/(tabs)/home');
  };

  return (
    <View style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.page}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <View style={styles.headerRow}>
              <Text style={styles.title}>Cable TV Subscription</Text>
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => {
                  void loadWalletBalance();
                }}
                style={styles.balanceBadge}
              >
                <Text style={styles.balanceText}>
                  {loadingWallet ? 'Loading...' : `Wallet: ${formatNaira(balance)}`}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Cable Provider</Text>
              {loadingProviders ? (
                <View style={styles.loadingPlansRow}>
                  <ActivityIndicator size="small" color="#0284c7" />
                  <Text style={styles.helperText}>Loading providers...</Text>
                </View>
              ) : providersError ? (
                <View style={styles.errorRow}>
                  <Text style={styles.errorText}>{providersError}</Text>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => {
                      void loadCableProviders();
                    }}
                    style={styles.retryButton}
                  >
                    <Text style={styles.retryButtonText}>Retry</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.providerGrid}>
                  {providers.map((prov) => {
                    const active = identifier === prov.identifier;
                    return (
                      <TouchableOpacity
                        key={prov.identifier}
                        activeOpacity={0.8}
                        disabled={submitting || verifying}
                        onPress={() => handleProviderChange(prov.identifier)}
                        style={[
                          styles.providerButton,
                          active && styles.providerButtonActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.providerButtonText,
                            active && styles.providerButtonTextActive,
                          ]}
                        >
                          {prov.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>IUC / Smartcard Number</Text>
              <View style={styles.iucRow}>
                <TextInput
                  style={[styles.input, styles.iucInput]}
                  keyboardType="number-pad"
                  placeholder="Enter IUC / Smartcard number"
                  placeholderTextColor="#94a3b8"
                  value={iuc}
                  onChangeText={handleIucChange}
                  editable={!submitting && !verifying}
                />
                <TouchableOpacity
                  activeOpacity={0.8}
                  disabled={verifying || submitting || !identifier}
                  onPress={() => {
                    void handleVerifyIuc();
                  }}
                  style={[
                    styles.verifyButton,
                    (verifying || submitting || !identifier) && styles.buttonDisabled,
                  ]}
                >
                  {verifying ? (
                    <ActivityIndicator size="small" color="#ffffff" />
                  ) : (
                    <Text style={styles.verifyButtonText}>Verify IUC</Text>
                  )}
                </TouchableOpacity>
              </View>
              {customerName ? (
                <View style={styles.verifiedBox}>
                  <Text style={styles.verifiedText}>
                    Customer: {customerName}
                    {currentBouquet ? ` • Current: ${currentBouquet}` : ''}
                  </Text>
                </View>
              ) : null}
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Select Bouquet / Plan</Text>
              {loadingPlans ? (
                <View style={styles.loadingPlansRow}>
                  <ActivityIndicator size="small" color="#2563eb" />
                  <Text style={styles.helperText}>Loading live bouquets...</Text>
                </View>
              ) : plansError ? (
                <View style={styles.errorRow}>
                  <Text style={styles.errorText}>{plansError}</Text>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => {
                      void loadCablePlans(identifier);
                    }}
                    style={styles.retryButton}
                  >
                    <Text style={styles.retryButtonText}>Retry</Text>
                  </TouchableOpacity>
                </View>
              ) : plans.length === 0 ? (
                <Text style={styles.helperText}>
                  No bouquets available for this provider.
                </Text>
              ) : (
                <ScrollView
                  style={styles.planList}
                  contentContainerStyle={styles.planListContent}
                  nestedScrollEnabled
                  keyboardShouldPersistTaps="handled"
                >
                  {plans.map((p, idx) => {
                    const isSelected = p.code === selectedPlanCode;
                    return (
                      <TouchableOpacity
                        key={`${p.code}-${idx}`}
                        activeOpacity={0.75}
                        disabled={submitting}
                        onPress={() => setSelectedPlanCode(p.code)}
                        style={[
                          styles.planOption,
                          isSelected && styles.planOptionSelected,
                        ]}
                      >
                        <Text
                          style={[
                            styles.planLabel,
                            isSelected && styles.planLabelSelected,
                          ]}
                          numberOfLines={1}
                        >
                          {p.label}
                        </Text>
                        <Text
                          style={[
                            styles.planPrice,
                            isSelected && styles.planPriceSelected,
                          ]}
                        >
                          {formatNaira(p.amount)}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              )}
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Phone Number (11 digits)</Text>
              <TextInput
                style={styles.input}
                keyboardType="phone-pad"
                maxLength={11}
                placeholder="08144216361"
                placeholderTextColor="#94a3b8"
                value={phone}
                onChangeText={(val: string) =>
                  setPhone(val.replace(/\D/g, '').slice(0, 11))
                }
                editable={!submitting}
              />
            </View>

            {activePlan && planAmount > 0 && (
              <View style={styles.breakdownBox}>
                <View style={styles.breakdownLine}>
                  <Text style={styles.breakdownText}>Bouquet Price</Text>
                  <Text style={styles.breakdownText}>{formatNaira(planAmount)}</Text>
                </View>
                <View style={styles.breakdownLine}>
                  <Text style={styles.breakdownText}>Service Fee</Text>
                  <Text style={styles.breakdownText}>{formatNaira(activeFee)}</Text>
                </View>
                <View style={styles.breakdownLine}>
                  <Text style={styles.breakdownBold}>Total Wallet Charge</Text>
                  <Text style={styles.breakdownBold}>{formatNaira(totalDebit)}</Text>
                </View>
              </View>
            )}

            <TouchableOpacity
              activeOpacity={0.85}
              disabled={submitting || !activePlan || !customerName}
              onPress={() => {
                void handleCablePurchase();
              }}
              style={[
                styles.submitButton,
                (submitting || !activePlan || !customerName) &&
                  styles.submitButtonDisabled,
              ]}
            >
              {submitting ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator size="small" color="#ffffff" />
                  <Text style={styles.submitButtonText}>Processing Subscription...</Text>
                </View>
              ) : (
                <Text style={styles.submitButtonText}>
                  {`Subscribe Cable${activePlan ? ` (${formatNaira(totalDebit)})` : ''}`}
                </Text>
              )}
            </TouchableOpacity>

            {lastReceipt && (
              <View style={styles.receiptBox}>
                <View style={styles.receiptLine}>
                  <Text style={styles.receiptBold}>Service</Text>
                  <Text style={styles.receiptValue}>{lastReceipt.service}</Text>
                </View>
                {lastReceipt.customer_name ? (
                  <View style={styles.receiptLine}>
                    <Text style={styles.receiptBold}>Customer</Text>
                    <Text style={styles.receiptValue}>{lastReceipt.customer_name}</Text>
                  </View>
                ) : null}
                <View style={styles.receiptLine}>
                  <Text style={styles.receiptBold}>IUC</Text>
                  <Text style={styles.receiptValue}>{lastReceipt.recipient}</Text>
                </View>
                {lastReceipt.bouquet_amount !== undefined ? (
                  <View style={styles.receiptLine}>
                    <Text style={styles.receiptBold}>Bouquet Amount</Text>
                    <Text style={styles.receiptValue}>
                      {formatNaira(lastReceipt.bouquet_amount)}
                    </Text>
                  </View>
                ) : null}
                {lastReceipt.service_fee !== undefined ? (
                  <View style={styles.receiptLine}>
                    <Text style={styles.receiptBold}>Service Fee</Text>
                    <Text style={styles.receiptValue}>
                      {formatNaira(lastReceipt.service_fee)}
                    </Text>
                  </View>
                ) : null}
                <View style={styles.receiptLine}>
                  <Text style={styles.receiptBold}>Total Charged</Text>
                  <Text style={styles.receiptValue}>
                    {formatNaira(lastReceipt.amount)}
                  </Text>
                </View>
                <View style={styles.receiptLine}>
                  <Text style={styles.receiptBold}>New Balance</Text>
                  <Text style={styles.receiptValue}>
                    {formatNaira(lastReceipt.final_balance)}
                  </Text>
                </View>
                <View style={styles.receiptLine}>
                  <Text style={styles.receiptBold}>Reference</Text>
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
                  onPress={() => {
                    void handleModalButton(button);
                  }}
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
    </View>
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
  scrollContent: {
    padding: 10,
    paddingTop: 40,
    paddingBottom: 40,
    gap: 10,
    maxWidth: 820,
    width: '100%',
    alignSelf: 'center',
  },
  card: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    padding: 10,
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    flexWrap: 'wrap',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
  },
  balanceBadge: {
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  balanceText: {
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
  providerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  providerButton: {
    flex: 1,
    minWidth: '30%',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  providerButtonActive: {
    borderColor: '#0284c7',
    backgroundColor: '#0284c7',
  },
  providerButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  providerButtonTextActive: {
    color: '#ffffff',
  },
  iucRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  input: {
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 6,
    fontSize: 13,
    color: '#0f172a',
    backgroundColor: '#ffffff',
  },
  iucInput: {
    flex: 1,
  },
  verifyButton: {
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#0284c7',
    backgroundColor: '#0284c7',
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 96,
  },
  verifyButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  buttonDisabled: {
    backgroundColor: '#94a3b8',
    borderColor: '#94a3b8',
  },
  verifiedBox: {
    padding: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#bae6fd',
    backgroundColor: '#f0f9ff',
  },
  verifiedText: {
    color: '#0369a1',
    fontSize: 12,
    fontWeight: '600',
  },
  loadingPlansRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
  },
  helperText: {
    fontSize: 11,
    color: '#64748b',
  },
  errorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
  },
  errorText: {
    flex: 1,
    fontSize: 11,
    color: '#b91c1c',
  },
  retryButton: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 4,
    backgroundColor: '#ffffff',
  },
  retryButtonText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0f172a',
  },
  planList: {
    maxHeight: 210,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    backgroundColor: '#f8fafc',
  },
  planListContent: {
    padding: 6,
    gap: 6,
  },
  planOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
  },
  planOptionSelected: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  planLabel: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: '#1e293b',
  },
  planLabelSelected: {
    color: '#1d4ed8',
    fontWeight: '700',
  },
  planPrice: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  planPriceSelected: {
    color: '#1d4ed8',
  },
  breakdownBox: {
    padding: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#f8fafc',
    gap: 4,
  },
  breakdownLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  breakdownText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#334155',
  },
  breakdownBold: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  submitButton: {
    width: '100%',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 6,
    backgroundColor: '#16a34a',
    alignItems: 'center',
    justifyContent: 'center',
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
    gap: 10,
  },
  receiptBold: {
    fontSize: 12,
    fontWeight: '700',
    color: '#14532d',
  },
  receiptValue: {
    fontSize: 12,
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
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0B1B48',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.58)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 20,
    alignItems: 'center',
    elevation: 12,
  },
  modalIconWrap: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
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
    marginBottom: 18,
  },
  modalButtonsRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 10,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalButtonPrimary: {
    backgroundColor: '#2563eb',
  },
  modalButtonSecondary: {
    backgroundColor: '#e2e8f0',
  },
  modalButtonDanger: {
    backgroundColor: '#dc2626',
  },
  modalButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
  modalButtonSecondaryText: {
    color: '#0f172a',
  },
});