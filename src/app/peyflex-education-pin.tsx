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

// type EducationPlan = {
//   key: string;
//   plan_id: string;
//   label?: string;
//   provider_id?: string;
//   provider_name?: string;
//   product?: string;
//   unitPrice: number;
// };

// type EducationReceipt = {
//   id: string;
//   reference: string;
//   service: string;
//   recipient: string;
//   plan_id?: string;
//   pin_name?: string;
//   plan?: string;
//   quantity?: number;
//   pin?: string;
//   card_serial?: string;
//   card_pin?: string;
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

// const QUICK_QUANTITIES = [1, 2, 3, 5, 10];

// const parseAmount = (value: unknown): number => {
//   const parsed = Number.parseFloat(String(value ?? '0'));
//   return Number.isFinite(parsed) ? parsed : 0;
// };

// const formatNaira = (value: unknown): string =>
//   `₦${parseAmount(value).toLocaleString('en-NG', {
//     minimumFractionDigits: 2,
//     maximumFractionDigits: 2,
//   })}`;

// const resolvePinDisplayName = (plan: Partial<EducationPlan> | null | undefined): string => {
//   const cleanLabel = String(plan?.label ?? '').trim();
//   if (cleanLabel) return cleanLabel;
//   return String(plan?.plan_id ?? '').trim().toUpperCase();
// };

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

// export default function PeyflexEducationPinNative() {
//   const router = useRouter();
//   const { api_url, user, fetchUserProfileById } = useApp();

//   const userId = user?.id;
//   const userBalance = user?.balance;
//   const trimmedApiUrl = api_url ? String(api_url).replace(/\/+$/, '') : '';
//   const apiBaseUrl = trimmedApiUrl ? `${trimmedApiUrl}/peyflex` : '';

//   const [plans, setPlans] = useState<EducationPlan[]>([]);
//   const [selectedPlanKey, setSelectedPlanKey] = useState<string>('');
//   const [loadingPlans, setLoadingPlans] = useState<boolean>(false);

//   const [quantityText, setQuantityText] = useState<string>('1');
//   const [phone, setPhone] = useState<string>('');
//   const [balance, setBalance] = useState<number>(() => parseAmount(userBalance));
//   const [loadingWallet, setLoadingWallet] = useState<boolean>(false);
//   const [submitting, setSubmitting] = useState<boolean>(false);
//   const [lastReceipt, setLastReceipt] = useState<EducationReceipt | null>(null);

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

//   const loadPlans = useCallback(async (): Promise<void> => {
//     if (!apiBaseUrl) return;
//     setLoadingPlans(true);
//     try {
//       const res = await fetch(`${apiBaseUrl}/get_education_plans.php`, {
//         cache: 'no-store',
//       });
//       const text = await res.text();
//       const data = safeJsonParse(text);
//       if (data?.success && Array.isArray(data.plans) && data.plans.length > 0) {
//         const mapped: EducationPlan[] = data.plans.map((item: any, idx: number) => ({
//           ...item,
//           key: `${item.provider_id || 'edu'}_${item.plan_id}_${idx}`,
//           plan_id: String(item.plan_id ?? ''),
//           unitPrice: parseAmount(item.unitPrice ?? item.amount ?? item.price ?? 0),
//         }));
//         setPlans(mapped);
//         setSelectedPlanKey((prev) =>
//           mapped.some((p) => p.key === prev) ? prev : mapped[0].key
//         );
//       }
//     } catch (err) {
//       console.error('Failed to load education providers/plans:', err);
//     } finally {
//       setLoadingPlans(false);
//     }
//   }, [apiBaseUrl]);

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

//   useEffect(() => {
//     void loadPlans();
//     void loadWalletBalance();
//   }, [loadPlans, loadWalletBalance]);

//   const activePlan: EducationPlan =
//     plans.find((p) => p.key === selectedPlanKey) ||
//     plans[0] || {
//       key: '',
//       plan_id: '',
//       label: '',
//       provider_id: '',
//       provider_name: '',
//       unitPrice: 0,
//       product: '',
//     };

//   const activePinName = resolvePinDisplayName(activePlan);
//   const cleanPhone = phone.replace(/\D/g, '').trim();
//   const rawQtyNumber = Number.parseInt(quantityText, 10);
//   const parsedQty =
//     Number.isFinite(rawQtyNumber) && rawQtyNumber >= 1
//       ? Math.min(20, rawQtyNumber)
//       : 1;
//   const totalAmount = parseAmount(activePlan.unitPrice) * parsedQty;

//   const validateForm = (): string | null => {
//     if (!userId) {
//       return 'User session missing. Please sign in again.';
//     }
//     if (!activePlan.plan_id) {
//       return 'Select an Education PIN type.';
//     }
//     if (!cleanPhone || cleanPhone.length !== 11) {
//       return 'Enter a valid 11-digit mobile phone number.';
//     }
//     if (!Number.isFinite(rawQtyNumber) || rawQtyNumber < 1 || rawQtyNumber > 20) {
//       return 'Quantity must be between 1 and 20.';
//     }
//     if (totalAmount > balance) {
//       return 'Insufficient wallet balance for this Education PIN order.';
//     }
//     return null;
//   };

//   const handlePurchasePin = async (): Promise<void> => {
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

//     setSubmitting(true);
//     try {
//       const response = await fetch(`${apiBaseUrl}/purchase_education.php`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           userId: Number(userId),
//           identifier: activePlan.provider_id || 'education',
//           plan_id: activePlan.plan_id,
//           plan_label: activePinName,
//           product: activePlan.product || '',
//           unit_price: activePlan.unitPrice,
//           quantity: parsedQty,
//           phone: cleanPhone,
//         }),
//       });

//       const text = await response.text();
//       const result = safeJsonParse(text);

//       if (!result) {
//         throw new Error('The server returned an invalid response.');
//       }

//       if (!response.ok || !result.success) {
//         throw new Error(result.error || 'Education PIN purchase failed.');
//       }

//       const previousBalance = balance;
//       const updatedBalance =
//         typeof result.new_balance === 'number' && Number.isFinite(result.new_balance)
//           ? result.new_balance
//           : Math.max(0, previousBalance - totalAmount);

//       setBalance(updatedBalance);

//       if (typeof fetchUserProfileById === 'function') {
//         await fetchUserProfileById();
//       }

//       const returnedPinName = String(
//         result.pin_name || result.plan_id || activePlan.plan_id
//       );

//       const txRecord: EducationReceipt = result.transaction ?? {
//         id: Date.now().toString(),
//         reference: String(result.reference || Date.now()),
//         service: `${returnedPinName.toUpperCase()} x${parsedQty}`,
//         recipient: cleanPhone,
//         plan_id: returnedPinName,
//         pin_name: returnedPinName,
//         plan: result.plan || activePinName,
//         quantity: parsedQty,
//         pin: result.pin ? String(result.pin) : '',
//         card_serial: result.card_serial ? String(result.card_serial) : '',
//         card_pin: result.card_pin ? String(result.card_pin) : '',
//         amount: totalAmount,
//         initial_balance: previousBalance,
//         final_balance: updatedBalance,
//         status: 'success',
//         created_at: new Date().toISOString(),
//       };

//       setLastReceipt(txRecord);
//       setPhone('');

//       showModal(
//         `${returnedPinName.toUpperCase()} PIN Purchased`,
//         `${returnedPinName.toUpperCase()} x${parsedQty} delivered for ${cleanPhone}`,
//         [{ text: 'OK', variant: 'primary' }],
//         'checkmark-circle-outline',
//         '#16a34a'
//       );
//     } catch (err: unknown) {
//       const message =
//         err instanceof Error
//           ? err.message
//           : 'Unable to complete Education PIN order.';
//       showModal(
//         'Purchase Failed',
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
//               <Text style={styles.title}>Education Result Checker PIN Purchase</Text>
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
//               <Text style={styles.label}>PIN Type</Text>
//               {loadingPlans ? (
//                 <View style={styles.loadingPlansRow}>
//                   <ActivityIndicator size="small" color="#2563eb" />
//                   <Text style={styles.helperText}>Loading education PINs...</Text>
//                 </View>
//               ) : plans.length === 0 ? (
//                 <Text style={styles.helperText}>No education PINs available.</Text>
//               ) : (
//                 <ScrollView
//                   style={styles.planList}
//                   contentContainerStyle={styles.planListContent}
//                   nestedScrollEnabled
//                   keyboardShouldPersistTaps="handled"
//                 >
//                   {plans.map((plan) => {
//                     const pinLabel = resolvePinDisplayName(plan);
//                     const isSelected = plan.key === activePlan.key;
//                     return (
//                       <TouchableOpacity
//                         key={plan.key}
//                         activeOpacity={0.75}
//                         disabled={submitting}
//                         onPress={() => setSelectedPlanKey(plan.key)}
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
//                           {pinLabel}
//                         </Text>
//                         <Text
//                           style={[
//                             styles.planPrice,
//                             isSelected && styles.planPriceSelected,
//                           ]}
//                         >
//                           {plan.unitPrice > 0 ? formatNaira(plan.unitPrice) : '—'}
//                         </Text>
//                       </TouchableOpacity>
//                     );
//                   })}
//                 </ScrollView>
//               )}
//             </View>

//             <View style={styles.fieldGroup}>
//               <Text style={styles.label}>Quantity (1 - 20)</Text>
//               <TextInput
//                 style={styles.input}
//                 keyboardType="number-pad"
//                 maxLength={2}
//                 placeholder="1"
//                 placeholderTextColor="#94a3b8"
//                 value={quantityText}
//                 onChangeText={(val: string) => setQuantityText(val.replace(/\D/g, ''))}
//                 editable={!submitting}
//               />
//               <View style={styles.quickQtyRow}>
//                 {QUICK_QUANTITIES.map((qty) => {
//                   const selected = parsedQty === qty;
//                   return (
//                     <TouchableOpacity
//                       key={qty}
//                       activeOpacity={0.75}
//                       disabled={submitting}
//                       onPress={() => setQuantityText(String(qty))}
//                       style={[
//                         styles.qtyChip,
//                         selected && styles.qtyChipSelected,
//                       ]}
//                     >
//                       <Text
//                         style={[
//                           styles.qtyChipText,
//                           selected && styles.qtyChipTextSelected,
//                         ]}
//                       >
//                         {qty} {qty === 1 ? 'PIN' : 'PINs'}
//                       </Text>
//                     </TouchableOpacity>
//                   );
//                 })}
//               </View>
//             </View>

//             <View style={styles.fieldGroup}>
//               <Text style={styles.label}>Recipient Phone Number (11 Digits)</Text>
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

//             <View style={styles.summaryBox}>
//               <Text style={styles.summaryText}>
//                 Total Charge:{' '}
//                 <Text style={styles.summaryBold}>{formatNaira(totalAmount)}</Text> (
//                 {parsedQty} x {formatNaira(activePlan.unitPrice)})
//               </Text>
//             </View>

//             <TouchableOpacity
//               activeOpacity={0.85}
//               disabled={submitting || loadingPlans || !activePlan.plan_id}
//               onPress={() => {
//                 void handlePurchasePin();
//               }}
//               style={[
//                 styles.submitButton,
//                 (submitting || loadingPlans || !activePlan.plan_id) &&
//                   styles.submitButtonDisabled,
//               ]}
//             >
//               {submitting ? (
//                 <View style={styles.loadingRow}>
//                   <ActivityIndicator size="small" color="#ffffff" />
//                   <Text style={styles.submitButtonText}>Purchasing PIN...</Text>
//                 </View>
//               ) : (
//                 <Text style={styles.submitButtonText}>
//                   {`Buy ${activePinName || 'PIN'} (${formatNaira(totalAmount)})`}
//                 </Text>
//               )}
//             </TouchableOpacity>

//             {lastReceipt && (
//               <View style={styles.receiptBox}>
//                 <View style={styles.receiptLine}>
//                   <Text style={styles.receiptBold}>PIN Name</Text>
//                   <Text style={styles.receiptValue}>
//                     {lastReceipt.pin_name || lastReceipt.plan_id || '—'}
//                   </Text>
//                 </View>
//                 <View style={styles.receiptLine}>
//                   <Text style={styles.receiptBold}>Service</Text>
//                   <Text style={styles.receiptValue}>{lastReceipt.service}</Text>
//                 </View>
//                 <View style={styles.receiptLine}>
//                   <Text style={styles.receiptBold}>Phone</Text>
//                   <Text style={styles.receiptValue}>{lastReceipt.recipient}</Text>
//                 </View>
//                 <View style={styles.receiptLine}>
//                   <Text style={styles.receiptBold}>Amount</Text>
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

//                 {(lastReceipt.card_serial || lastReceipt.card_pin || lastReceipt.pin) && (
//                   <View style={styles.pinDetailBox}>
//                     {lastReceipt.card_serial ? (
//                       <Text style={styles.pinDetailText}>
//                         <Text style={styles.pinDetailBold}>Serial: </Text>
//                         {lastReceipt.card_serial}
//                       </Text>
//                     ) : null}
//                     {lastReceipt.card_pin ? (
//                       <Text style={styles.pinDetailText}>
//                         <Text style={styles.pinDetailBold}>PIN: </Text>
//                         {lastReceipt.card_pin}
//                       </Text>
//                     ) : null}
//                     {lastReceipt.pin ? (
//                       <Text style={styles.pinDetailText}>
//                         <Text style={styles.pinDetailBold}>All PINs: </Text>
//                         {lastReceipt.pin}
//                       </Text>
//                     ) : null}
//                   </View>
//                 )}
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
//     // borderWidth: 1,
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
//     flex: 1,
//     fontSize: 15,
//     fontWeight: '700',
//     // color: '#0f172a',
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
//     maxHeight: 200,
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
//   input: {
//     width: '100%',
//     paddingVertical: 10,
//     paddingHorizontal: 12,
//     borderWidth: 1,
//     borderColor: '#cbd5e1',
//     borderRadius: 6,
//     fontSize: 13,
//     color: '#0f172a',
//     backgroundColor: '#ffffff',
//   },
//   quickQtyRow: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     gap: 8,
//     marginTop: 2,
//   },
//   qtyChip: {
//     paddingVertical: 6,
//     paddingHorizontal: 10,
//     borderRadius: 6,
//     borderWidth: 1,
//     borderColor: '#cbd5e1',
//     backgroundColor: '#f8fafc',
//   },
//   qtyChipSelected: {
//     borderColor: '#2563eb',
//     backgroundColor: '#dbeafe',
//   },
//   qtyChipText: {
//     fontSize: 11,
//     fontWeight: '600',
//     color: '#334155',
//   },
//   qtyChipTextSelected: {
//     color: '#1e40af',
//   },
//   summaryBox: {
//     padding: 10,
//     borderRadius: 6,
//     borderWidth: 1,
//     borderColor: '#e2e8f0',
//     backgroundColor: '#f8fafc',
//   },
//   summaryText: {
//     fontSize: 12,
//     color: '#0f172a',
//   },
//   summaryBold: {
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
//   pinDetailBox: {
//     marginTop: 6,
//     padding: 10,
//     borderRadius: 6,
//     backgroundColor: '#ffffff',
//     borderWidth: 1,
//     borderColor: '#16a34a',
//     gap: 4,
//   },
//   pinDetailText: {
//     fontSize: 12,
//     color: '#14532d',
//   },
//   pinDetailBold: {
//     fontWeight: '700',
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

type EducationPlan = {
  key: string;
  plan_id: string;
  label?: string;
  provider_id?: string;
  provider_name?: string;
  unitPrice: number;
  product?: string;
  [key: string]: any;
};

type ReceiptRecord = {
  id: string | number;
  reference: string | number;
  service: string;
  recipient: string;
  plan_id: string;
  pin_name: string;
  plan: string;
  quantity: number;
  pin: string;
  card_serial: string;
  card_pin: string;
  amount: number;
  initial_balance: number;
  final_balance: number;
  status: string;
  created_at: string;
};

const EDU_PRICE_ID_BY_PLAN: Record<string, string> = {
  waec: '42',
  neco: '43',
  nabteb: '44',
};

const QUICK_QUANTITIES = [1, 2, 3, 5, 10];

const formatNaira = (value: unknown): string => {
  const num = Number(value ?? 0);
  const safeNum = Number.isFinite(num) ? num : 0;
  return `₦${safeNum.toLocaleString('en-NG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const resolvePinDisplayName = (plan?: Partial<EducationPlan> | null): string => {
  const cleanLabel = String(plan?.label ?? '').trim();
  if (cleanLabel) return cleanLabel;
  return String(plan?.plan_id ?? '').trim().toUpperCase();
};

const getCustomerUnitPrice = (
  plan: Partial<EducationPlan> | null | undefined,
  prices: PriceItem[] = [],
): number => {
  const apiFallback = Number(plan?.unitPrice ?? 0);
  const safeFallback = Number.isFinite(apiFallback) ? apiFallback : 0;
  if (!plan || !plan.plan_id) return safeFallback;

  const code = String(plan.plan_id).trim().toLowerCase();
  const targetId = EDU_PRICE_ID_BY_PLAN[code];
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

export default function PeyflexEducationPinScreen() {
  const router = useRouter();
  const { api_url, user, prices = [], fetchUserProfileById } = useApp();

  const userId = user?.id;
  const normalizedBase = api_url ? String(api_url).replace(/\/+$/, '') : '';
  const apiBaseUrl = normalizedBase ? `${normalizedBase}/peyflex` : '';

  const [plans, setPlans] = useState<EducationPlan[]>([]);
  const [selectedPlanKey, setSelectedPlanKey] = useState<string>('');
  const [loadingPlans, setLoadingPlans] = useState<boolean>(false);

  const [quantityInput, setQuantityInput] = useState<string>('1');
  const [phone, setPhone] = useState<string>('');
  const [balance, setBalance] = useState<number>(0);
  const [loadingWallet, setLoadingWallet] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [lastReceipt, setLastReceipt] = useState<ReceiptRecord | null>(null);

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
      await button.onPress();
    }
  };

  const loadPlans = useCallback(async () => {
    if (!apiBaseUrl) return;
    setLoadingPlans(true);
    try {
      const res = await fetch(`${apiBaseUrl}/get_education_plans.php`, {
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-store' },
      });
      const data = await res.json();
      if (data?.success && Array.isArray(data.plans) && data.plans.length > 0) {
        const mapped: EducationPlan[] = data.plans.map((item: any, idx: number) => ({
          ...item,
          key: `${item.provider_id || 'edu'}_${item.plan_id}_${idx}`,
          unitPrice: Number(item.unitPrice ?? 0),
        }));
        setPlans(mapped);
        setSelectedPlanKey((prev) =>
          mapped.some((p) => p.key === prev) ? prev : mapped[0].key,
        );
      }
    } catch (err) {
      console.error('Failed to load education providers/plans:', err);
    } finally {
      setLoadingPlans(false);
    }
  }, [apiBaseUrl]);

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
      console.error('Failed to load wallet balance:', err);
    } finally {
      setLoadingWallet(false);
    }
  }, [apiBaseUrl, userId]);

  useEffect(() => {
    void loadPlans();
    void loadWalletBalance();
  }, [loadPlans, loadWalletBalance]);

  const activePlan: EducationPlan =
    plans.find((p) => p.key === selectedPlanKey) ||
    plans[0] || {
      key: '',
      plan_id: '',
      label: '',
      provider_id: '',
      provider_name: '',
      unitPrice: 0,
      product: '',
    };

  const activePinName = resolvePinDisplayName(activePlan);
  const cleanPhone = phone.replace(/\D/g, '').trim();

  const rawQtyNumber = Number(quantityInput);
  const parsedQty = Math.max(1, Math.min(20, Number.isFinite(rawQtyNumber) && rawQtyNumber > 0 ? Math.floor(rawQtyNumber) : 1));

  const apiUnitPrice = Number(activePlan.unitPrice ?? 0);
  const customerUnitPrice = activePlan.plan_id
    ? getCustomerUnitPrice(activePlan, Array.isArray(prices) ? prices : [])
    : 0;

  const totalAmount = Number((customerUnitPrice * parsedQty).toFixed(2));
  const providerTotalAmount = Number((apiUnitPrice * parsedQty).toFixed(2));

  const handleQuantityChange = (text: string) => {
    const digitsOnly = text.replace(/\D/g, '');
    if (digitsOnly === '') {
      setQuantityInput('');
      return;
    }
    const num = Number(digitsOnly);
    if (num > 20) {
      setQuantityInput('20');
      return;
    }
    setQuantityInput(digitsOnly);
  };

  const handleSelectQuickQty = (qty: number) => {
    setQuantityInput(String(qty));
  };

  const validateForm = (): string | null => {
    if (!apiBaseUrl) {
      return 'The API URL is not configured. Please try again later.';
    }
    if (!userId) {
      return 'User session not found. Please log in again.';
    }
    if (!activePlan.plan_id) {
      return 'Select an Education PIN type.';
    }
    if (!cleanPhone || cleanPhone.length !== 11) {
      return 'Enter a valid 11-digit mobile phone number.';
    }
    if (!Number.isFinite(rawQtyNumber) || rawQtyNumber < 1 || rawQtyNumber > 20) {
      return 'Quantity must be between 1 and 20.';
    }
    if (totalAmount > balance) {
      return 'Insufficient wallet balance for this Education PIN order.';
    }
    return null;
  };

  const handlePurchasePin = () => {
    if (submitting) return;

    const validationError = validateForm();
    if (validationError) {
      showModal(
        'Check Details',
        validationError,
        [{ text: 'OK', variant: 'primary' }],
        'alert-circle-outline',
        '#dc2626',
      );
      return;
    }

    setSubmitting(true);

    void (async () => {
      try {
        const response = await fetch(`${apiBaseUrl}/purchase_education.php`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userId: Number(userId),
            identifier: activePlan.provider_id || 'education',
            plan_id: activePlan.plan_id,
            plan_label: activePinName,
            product: activePlan.product || '',
            unit_price: customerUnitPrice,
            total_amount: totalAmount,
            provider_unit_price: apiUnitPrice,
            provider_total_amount: providerTotalAmount,
            quantity: parsedQty,
            phone: cleanPhone,
          }),
        });

        let result: any;
        try {
          result = await response.json();
        } catch {
          throw new Error('The server returned an invalid response.');
        }

        if (!response.ok || !result?.success) {
          throw new Error(result?.error || 'Education PIN purchase failed.');
        }

        const updatedBalance =
          typeof result.new_balance === 'number'
            ? result.new_balance
            : Math.max(0, balance - totalAmount);

        setBalance(updatedBalance);

        const returnedPinName = String(result.pin_name || result.plan_id || activePlan.plan_id);

        const txRecord: ReceiptRecord = result.transaction || {
          id: Date.now().toString(),
          reference: Date.now().toString(),
          service: `${returnedPinName.toUpperCase()} x${parsedQty}`,
          recipient: cleanPhone,
          plan_id: returnedPinName,
          pin_name: returnedPinName,
          plan: result.plan || activePinName,
          quantity: parsedQty,
          pin: result.pin || '',
          card_serial: result.card_serial || '',
          card_pin: result.card_pin || '',
          amount: totalAmount,
          initial_balance: balance,
          final_balance: updatedBalance,
          status: 'success',
          created_at: new Date().toISOString(),
        };

        setLastReceipt(txRecord);
        setPhone('');

        if (typeof fetchUserProfileById === 'function') {
          await fetchUserProfileById();
        }

        showModal(
          `${returnedPinName.toUpperCase()} PIN Purchased`,
          `${returnedPinName.toUpperCase()} x${parsedQty} delivered for ${cleanPhone}`,
          [{ text: 'OK', variant: 'primary' }],
          'checkmark-circle-outline',
          '#16a34a',
        );
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to complete Education PIN order.';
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

  const isSubmitDisabled = submitting || loadingPlans || !activePlan.plan_id;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerBoundary}>
          <View style={styles.iconBox}>
            <Ionicons name="school-outline" size={16} color="#0f172a" />
          </View>
          <View style={styles.headerTextContainer}>
            <Text style={styles.mainTitle}>Education Result Checker PIN</Text>
            <Text style={styles.subTitle}>Purchase WAEC, NECO, and NABTEB result pins</Text>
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
              <Text style={styles.fieldLabel}>PIN Type</Text>
              {activePlan.plan_id ? (
                <View style={styles.verifiedTag}>
                  <Ionicons name="checkmark-circle" size={10} color="#1d4ed8" />
                  <Text style={styles.verifiedTagText}>Selected</Text>
                </View>
              ) : null}
            </View>

            {loadingPlans ? (
              <View style={styles.loadingInlineRow}>
                <ActivityIndicator size="small" color="#2563eb" />
                <Text style={styles.helperText}>Loading education PINs...</Text>
              </View>
            ) : plans.length === 0 ? (
              <Text style={styles.helperText}>No education PIN plans available.</Text>
            ) : (
              <View style={styles.selectorWrap}>
                {plans.map((plan) => {
                  const isSelected = plan.key === activePlan.key;
                  const pinLabel = resolvePinDisplayName(plan);
                  const unitCharge = getCustomerUnitPrice(
                    plan,
                    Array.isArray(prices) ? prices : [],
                  );
                  return (
                    <TouchableOpacity
                      key={plan.key}
                      style={[
                        styles.selectorChip,
                        isSelected ? styles.selectorChipActive : null,
                      ]}
                      onPress={() => setSelectedPlanKey(plan.key)}
                      activeOpacity={0.8}
                      disabled={submitting}
                    >
                      <Text
                        style={[
                          styles.selectorChipText,
                          isSelected ? styles.selectorChipTextActive : null,
                        ]}
                      >
                        {pinLabel}
                        {unitCharge > 0 ? ` (${formatNaira(unitCharge)})` : ''}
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
              <Text style={styles.fieldLabel}>Quantity (1 - 20)</Text>
              <Text style={styles.lengthIndicator}>{parsedQty} selected</Text>
            </View>

            <TextInput
              style={styles.textInput}
              placeholder="1"
              placeholderTextColor="#94a3b8"
              keyboardType="numeric"
              maxLength={2}
              value={quantityInput}
              onChangeText={handleQuantityChange}
              editable={!submitting}
              accessibilityLabel="Quantity between 1 and 20"
            />

            <View style={styles.quickQtyRow}>
              {QUICK_QUANTITIES.map((qty) => {
                const isSelected = parsedQty === qty && quantityInput !== '';
                return (
                  <TouchableOpacity
                    key={qty}
                    style={[
                      styles.qtyChip,
                      isSelected ? styles.qtyChipActive : null,
                    ]}
                    onPress={() => handleSelectQuickQty(qty)}
                    activeOpacity={0.8}
                    disabled={submitting}
                  >
                    <Text
                      style={[
                        styles.qtyChipText,
                        isSelected ? styles.qtyChipTextActive : null,
                      ]}
                    >
                      {qty} {qty === 1 ? 'PIN' : 'PINs'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <View style={styles.stepRow}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepBadgeText}>03</Text>
              </View>
              <Text style={styles.fieldLabel}>Recipient Phone Number</Text>
              <Text
                style={[
                  styles.lengthIndicator,
                  cleanPhone.length === 11 ? styles.lengthIndicatorActive : null,
                ]}
              >
                {cleanPhone.length}/11 digits
              </Text>
            </View>

            <TextInput
              style={styles.textInput}
              placeholder="08144216361"
              placeholderTextColor="#94a3b8"
              keyboardType="phone-pad"
              maxLength={11}
              value={phone}
              onChangeText={(text) => setPhone(text.replace(/\D/g, '').slice(0, 11))}
              editable={!submitting}
              accessibilityLabel="Recipient Phone Number (11 Digits)"
            />
          </View>

          <View style={styles.summaryBox}>
            <Text style={styles.summaryText}>
              Total Charge: <Text style={styles.summaryBold}>{formatNaira(totalAmount)}</Text>{' '}
              ({parsedQty} x {formatNaira(customerUnitPrice)})
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.submitBtn, isSubmitDisabled ? styles.submitBtnDisabled : null]}
            activeOpacity={0.8}
            disabled={isSubmitDisabled}
            onPress={handlePurchasePin}
          >
            {submitting ? (
              <ActivityIndicator color="#ffffff" size="small" />
            ) : (
              <Text style={styles.submitBtnText}>
                Buy {activePinName || 'PIN'} ({formatNaira(totalAmount)})
              </Text>
            )}
          </TouchableOpacity>

          {lastReceipt ? (
            <View style={styles.receiptBox}>
              <View style={styles.receiptLine}>
                <Text style={styles.receiptLabel}>PIN Name</Text>
                <Text style={styles.receiptValue}>
                  {lastReceipt.pin_name || lastReceipt.plan_id}
                </Text>
              </View>
              <View style={styles.receiptLine}>
                <Text style={styles.receiptLabel}>Service</Text>
                <Text style={styles.receiptValue}>{lastReceipt.service}</Text>
              </View>
              <View style={styles.receiptLine}>
                <Text style={styles.receiptLabel}>Phone</Text>
                <Text style={styles.receiptValue}>{lastReceipt.recipient}</Text>
              </View>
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
              <View style={styles.receiptLine}>
                <Text style={styles.receiptLabel}>Reference</Text>
                <Text style={styles.receiptValue}>{lastReceipt.reference}</Text>
              </View>

              {lastReceipt.card_serial || lastReceipt.card_pin || lastReceipt.pin ? (
                <View style={styles.pinDetailBox}>
                  {lastReceipt.card_serial ? (
                    <Text style={styles.pinDetailText}>
                      <Text style={styles.pinDetailBold}>Serial: </Text>
                      {lastReceipt.card_serial}
                    </Text>
                  ) : null}
                  {lastReceipt.card_pin ? (
                    <Text style={styles.pinDetailText}>
                      <Text style={styles.pinDetailBold}>PIN: </Text>
                      {lastReceipt.card_pin}
                    </Text>
                  ) : null}
                  {lastReceipt.pin ? (
                    <Text style={styles.pinDetailText}>
                      <Text style={styles.pinDetailBold}>All PINs: </Text>
                      {lastReceipt.pin}
                    </Text>
                  ) : null}
                </View>
              ) : null}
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
  verifiedTagText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#1d4ed8',
    textTransform: 'uppercase',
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
  selectorWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  selectorChip: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 6,
    backgroundColor: '#f8fafc',
    minWidth: '30%',
    flexGrow: 1,
  },
  selectorChipActive: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  selectorChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
    textAlign: 'center',
  },
  selectorChipTextActive: {
    color: '#2563eb',
    fontWeight: '800',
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
  quickQtyRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  qtyChip: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#f8fafc',
  },
  qtyChipActive: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  qtyChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#334155',
  },
  qtyChipTextActive: {
    color: '#2563eb',
    fontWeight: '800',
  },
  summaryBox: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 6,
    padding: 10,
  },
  summaryText: {
    fontSize: 12,
    color: '#0f172a',
  },
  summaryBold: {
    fontWeight: '800',
    color: '#0f172a',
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
  pinDetailBox: {
    marginTop: 6,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#16a34a',
    borderRadius: 6,
    padding: 10,
    gap: 4,
  },
  pinDetailText: {
    fontSize: 12,
    color: '#0f172a',
  },
  pinDetailBold: {
    fontWeight: '700',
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