// import React, { useCallback, useEffect, useState } from 'react';
// import {
//   ActivityIndicator,
//   Alert,
//   Pressable,
//   SafeAreaView,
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

// interface DiscoPlan {
//   code: string;
//   name: string;
// }

// interface ElectricityReceipt {
//   id: string;
//   reference: string;
//   service: string;
//   recipient: string;
//   customer_name?: string;
//   token?: string;
//   amount: number;
//   initial_balance: number;
//   final_balance: number;
//   status: string;
//   created_at: string;
// }

// const DISCO_PLANS: DiscoPlan[] = [
//   { code: 'ikeja-electric', name: 'Ikeja Electric (IKEDC)' },
//   { code: 'eko-electric', name: 'Eko Electric (EKEDC)' },
//   { code: 'abuja-electric', name: 'Abuja Electric (AEDC)' },
//   { code: 'ibadan-electric', name: 'Ibadan Electric (IBEDC)' },
//   { code: 'enugu-electric', name: 'Enugu Electric (EEDC)' },
//   { code: 'portharcourt-electric', name: 'Port Harcourt Electric (PHED)' },
//   { code: 'kano-electric', name: 'Kano Electric (KEDCO)' },
//   { code: 'kaduna-electric', name: 'Kaduna Electric (KAEDCO)' },
//   { code: 'benin-electric', name: 'Benin Electric (BEDC)' },
//   { code: 'jos-electric', name: 'Jos Electric (JED)' },
//   { code: 'yola-electric', name: 'Yola Electric (YEDC)' },
// ];

// const QUICK_AMOUNTS: number[] = [600, 1000, 2000, 5000, 10000, 20000];

// const formatNaira = (value: number | string = 0): string =>
//   `₦${Number(value || 0).toLocaleString('en-NG', {
//     minimumFractionDigits: 2,
//     maximumFractionDigits: 2,
//   })}`;

// export default function PeyflexElectricityRechargeNative(): React.JSX.Element {
//   const { api_url, user, fetchUserProfileById } = useApp();
//   const router = useRouter();

//   const userId = user?.id;
//   const cleanApiUrl = api_url ? api_url.replace(/\/+$/, '') : '';
//   const apiBaseUrl = cleanApiUrl ? `${cleanApiUrl}/peyflex` : '';

//   const [plan, setPlan] = useState<string>('ikeja-electric');
//   const [meterType, setMeterType] = useState<'prepaid' | 'postpaid'>('prepaid');
//   const [meter, setMeter] = useState<string>('');
//   const [customerName, setCustomerName] = useState<string>('');
//   const [verifying, setVerifying] = useState<boolean>(false);

//   const [phone, setPhone] = useState<string>('');
//   const [amount, setAmount] = useState<string>('');
//   const [balance, setBalance] = useState<number>(0);
//   const [loadingWallet, setLoadingWallet] = useState<boolean>(false);
//   const [submitting, setSubmitting] = useState<boolean>(false);
//   const [lastReceipt, setLastReceipt] = useState<ElectricityReceipt | null>(null);
//   const [fetchError, setFetchError] = useState<string>('');

//   const loadWalletBalance = useCallback(async (): Promise<void> => {
//     if (!apiBaseUrl || !userId) return;
//     setLoadingWallet(true);
//     setFetchError('');
//     try {
//       const res = await fetch(
//         `${apiBaseUrl}/get_wallet_summary.php?userId=${encodeURIComponent(String(userId))}`
//       );
//       const text = await res.text();
//       const data = JSON.parse(text);
//       const rawBalance =
//         data?.balance ??
//         data?.wallet_balance ??
//         data?.data?.balance ??
//         data?.data?.wallet_balance;

//       if (
//         rawBalance !== undefined &&
//         rawBalance !== null &&
//         Number.isFinite(Number(rawBalance))
//       ) {
//         setBalance(Number(rawBalance));
//       }
//     } catch (err) {
//       console.error('Failed to load wallet balance:', err);
//       setFetchError('Could not load wallet summary.');
//     } finally {
//       setLoadingWallet(false);
//     }
//   }, [apiBaseUrl, userId]);

//   useEffect(() => {
//     loadWalletBalance();
//   }, [loadWalletBalance]);

//   const cleanMeter = meter.replace(/\s+/g, '');
//   const cleanPhone = phone.replace(/\D/g, '');
//   const numericAmount = Number(amount);

//   const handleMeterChange = (value: string): void => {
//     setMeter(value);
//     setCustomerName('');
//   };

//   const handlePlanOrTypeChange = (
//     nextPlan?: string,
//     nextType?: 'prepaid' | 'postpaid'
//   ): void => {
//     if (nextPlan !== undefined) setPlan(nextPlan);
//     if (nextType !== undefined) setMeterType(nextType);
//     setCustomerName('');
//   };

//   const handleVerifyMeter = async (): Promise<void> => {
//     if (!cleanMeter || cleanMeter.length < 6) {
//       Alert.alert(
//         'Meter Required',
//         'Enter a valid meter number before verifying.'
//       );
//       return;
//     }

//     if (!apiBaseUrl) {
//       Alert.alert('Configuration Error', 'Missing API base URL in AppContext.');
//       return;
//     }

//     setVerifying(true);
//     setCustomerName('');
//     try {
//       const params = new URLSearchParams({
//         identifier: 'electricity',
//         meter: cleanMeter,
//         plan,
//         type: meterType,
//       });

//       const res = await fetch(`${apiBaseUrl}/verify_meter.php?${params.toString()}`);
//       const text = await res.text();
//       const data = JSON.parse(text);

//       const resolvedName = String(
//         data?.customer_name ?? data?.data?.customer_name ?? data?.data?.name ?? ''
//       ).trim();

//       if (!res.ok || data?.success === false || !resolvedName) {
//         throw new Error(data?.error || data?.message || 'Meter verification failed.');
//       }

//       setCustomerName(resolvedName);
//       Alert.alert('Meter Verified', resolvedName);
//     } catch (err: unknown) {
//       const message =
//         err instanceof Error ? err.message : 'Unable to verify meter number.';
//       Alert.alert('Verification Failed', message);
//     } finally {
//       setVerifying(false);
//     }
//   };

//   const validateForm = (): string | null => {
//     if (!userId) {
//       return 'User session missing. Please sign in again.';
//     }
//     if (!plan) {
//       return 'Select an electricity DISCO.';
//     }
//     if (!cleanMeter || cleanMeter.length < 6) {
//       return 'Enter a valid meter number.';
//     }
//     if (!customerName) {
//       return 'Verify the meter number first to confirm customer name.';
//     }
//     if (cleanPhone.length !== 11) {
//       return 'Enter a valid 11-digit phone number.';
//     }
//     if (!numericAmount || numericAmount < 600 || numericAmount > 500000) {
//       return 'Enter an amount between ₦600 and ₦500,000.';
//     }
//     if (numericAmount > balance) {
//       return 'Insufficient wallet balance for this meter recharge.';
//     }
//     return null;
//   };

//   const handleElectricityPurchase = async (): Promise<void> => {
//     const validationError = validateForm();
//     if (validationError) {
//       Alert.alert('Check Details', validationError);
//       return;
//     }

//     setSubmitting(true);
//     try {
//       const response = await fetch(`${apiBaseUrl}/purchase_electricity.php`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           userId: Number(userId),
//           identifier: 'electricity',
//           meter: cleanMeter,
//           plan,
//           amount: numericAmount,
//           type: meterType,
//           phone: cleanPhone,
//           customer_name: customerName,
//         }),
//       });

//       const text = await response.text();
//       const result = JSON.parse(text);

//       if (!response.ok || result?.success === false) {
//         throw new Error(result?.error || result?.message || 'Electricity recharge failed.');
//       }

//       const updatedBalance =
//         typeof result?.new_balance === 'number'
//           ? result.new_balance
//           : typeof result?.balance === 'number'
//           ? result.balance
//           : Math.max(0, balance - numericAmount);

//       setBalance(updatedBalance);

//       if (typeof fetchUserProfileById === 'function' && userId) {
//         await fetchUserProfileById(userId);
//       }

//       const txRecord: ElectricityReceipt = result?.transaction || {
//         id: Date.now().toString(),
//         reference: String(result?.reference || Date.now()),
//         service: `${plan.toUpperCase()} (${meterType.toUpperCase()}) Meter ${cleanMeter}`,
//         recipient: cleanMeter,
//         customer_name: customerName,
//         token: result?.token || '',
//         amount: numericAmount,
//         initial_balance: balance,
//         final_balance: updatedBalance,
//         status: 'success',
//         created_at: new Date().toISOString(),
//       };

//       setLastReceipt(txRecord);
//       setAmount('');

//       Alert.alert(
//         'Electricity Recharged',
//         txRecord.token
//           ? `Token: ${txRecord.token}`
//           : `${formatNaira(txRecord.amount)} applied to meter ${cleanMeter}`
//       );
//     } catch (err: unknown) {
//       const message =
//         err instanceof Error
//           ? err.message
//           : 'Unable to process electricity recharge right now.';
//       Alert.alert('Recharge Failed', message);
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleBackToHome = (): void => {
//     router.replace('/(tabs)/home');
//   };

//   return (
//     <SafeAreaView style={styles.safeArea}>
//       <ScrollView
//         contentContainerStyle={styles.scrollContent}
//         keyboardShouldPersistTaps="handled"
//         showsVerticalScrollIndicator={false}
//       >
//         <View style={styles.card}>
//           <View style={styles.headerRow}>
//             <View style={styles.titleRow}>
//               <Ionicons name="flash-outline" size={18} color="#2563eb" />
//               <Text style={styles.title}>Electricity Meter Top-Up</Text>
//             </View>
//             <TouchableOpacity
//               activeOpacity={0.75}
//               onPress={loadWalletBalance}
//               style={styles.balanceBadge}
//             >
//               <Text style={styles.balanceText}>
//                 {loadingWallet ? 'Loading...' : `Wallet: ${formatNaira(balance)}`}
//               </Text>
//             </TouchableOpacity>
//           </View>

//           {fetchError ? (
//             <Text style={styles.errorText}>{fetchError}</Text>
//           ) : null}

//           {/* Electricity Provider (DISCO) */}
//           <View style={styles.fieldGroup}>
//             <Text style={styles.label}>Electricity Provider (DISCO)</Text>
//             <View style={styles.discoGrid}>
//               {DISCO_PLANS.map((disco) => {
//                 const active = plan === disco.code;
//                 return (
//                   <TouchableOpacity
//                     key={disco.code}
//                     activeOpacity={0.75}
//                     onPress={() => handlePlanOrTypeChange(disco.code, undefined)}
//                     style={[
//                       styles.discoChip,
//                       active && styles.discoChipActive,
//                     ]}
//                   >
//                     <Text
//                       style={[
//                         styles.discoChipText,
//                         active && styles.discoChipTextActive,
//                       ]}
//                       numberOfLines={1}
//                     >
//                       {disco.name}
//                     </Text>
//                   </TouchableOpacity>
//                 );
//               })}
//             </View>
//           </View>

//           {/* Meter Type */}
//           <View style={styles.fieldGroup}>
//             <Text style={styles.label}>Meter Type</Text>
//             <View style={styles.typeGrid}>
//               <TouchableOpacity
//                 activeOpacity={0.75}
//                 onPress={() => handlePlanOrTypeChange(undefined, 'prepaid')}
//                 style={[
//                   styles.typeButton,
//                   meterType === 'prepaid' && styles.typeButtonActive,
//                 ]}
//               >
//                 <Text
//                   style={[
//                     styles.typeButtonText,
//                     meterType === 'prepaid' && styles.typeButtonTextActive,
//                   ]}
//                 >
//                   PREPAID
//                 </Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 activeOpacity={0.75}
//                 onPress={() => handlePlanOrTypeChange(undefined, 'postpaid')}
//                 style={[
//                   styles.typeButton,
//                   meterType === 'postpaid' && styles.typeButtonActive,
//                 ]}
//               >
//                 <Text
//                   style={[
//                     styles.typeButtonText,
//                     meterType === 'postpaid' && styles.typeButtonTextActive,
//                   ]}
//                 >
//                   POSTPAID
//                 </Text>
//               </TouchableOpacity>
//             </View>
//           </View>

//           {/* Meter Number & Verify */}
//           <View style={styles.fieldGroup}>
//             <Text style={styles.label}>Meter Number</Text>
//             <View style={styles.meterRow}>
//               <TextInput
//                 style={[styles.input, styles.meterInput]}
//                 keyboardType="number-pad"
//                 placeholder="Enter meter number"
//                 placeholderTextColor="#94a3b8"
//                 value={meter}
//                 onChangeText={handleMeterChange}
//               />
//               <TouchableOpacity
//                 activeOpacity={0.75}
//                 disabled={verifying}
//                 onPress={handleVerifyMeter}
//                 style={[
//                   styles.verifyButton,
//                   verifying && styles.buttonDisabled,
//                 ]}
//               >
//                 {verifying ? (
//                   <ActivityIndicator size="small" color="#ffffff" />
//                 ) : (
//                   <Text style={styles.verifyButtonText}>Verify Meter</Text>
//                 )}
//               </TouchableOpacity>
//             </View>
//             {customerName ? (
//               <View style={styles.verifiedBox}>
//                 <Text style={styles.verifiedText}>Customer: {customerName}</Text>
//               </View>
//             ) : null}
//           </View>

//           {/* Customer Phone Number */}
//           <View style={styles.fieldGroup}>
//             <Text style={styles.label}>Customer Phone Number (11 digits)</Text>
//             <TextInput
//               style={styles.input}
//               keyboardType="number-pad"
//               maxLength={11}
//               placeholder="08012345678"
//               placeholderTextColor="#94a3b8"
//               value={phone}
//               onChangeText={(val: string) => setPhone(val.replace(/\D/g, ''))}
//             />
//           </View>

//           {/* Amount */}
//           <View style={styles.fieldGroup}>
//             <Text style={styles.label}>Amount from (₦600 - ₦500,000)</Text>
//             <TextInput
//               style={styles.input}
//               keyboardType="numeric"
//               placeholder="Enter amount in NGN"
//               placeholderTextColor="#94a3b8"
//               value={amount}
//               onChangeText={(val: string) => setAmount(val.replace(/[^0-9.]/g, ''))}
//             />
//             <View style={styles.quickAmountRow}>
//               {QUICK_AMOUNTS.map((preset) => {
//                 const selected = numericAmount === preset;
//                 return (
//                   <TouchableOpacity
//                     key={preset}
//                     activeOpacity={0.75}
//                     onPress={() => setAmount(String(preset))}
//                     style={[
//                       styles.amountChip,
//                       selected && styles.amountChipSelected,
//                     ]}
//                   >
//                     <Text
//                       style={[
//                         styles.amountChipText,
//                         selected && styles.amountChipTextSelected,
//                       ]}
//                     >
//                       ₦{preset.toLocaleString('en-NG')}
//                     </Text>
//                   </TouchableOpacity>
//                 );
//               })}
//             </View>
//           </View>

//           {/* Submit */}
//           <TouchableOpacity
//             activeOpacity={0.8}
//             disabled={submitting || !customerName}
//             onPress={handleElectricityPurchase}
//             style={[
//               styles.submitButton,
//               (submitting || !customerName) && styles.submitButtonDisabled,
//             ]}
//           >
//             <Text style={styles.submitButtonText}>
//               {submitting
//                 ? 'Processing Recharge...'
//                 : `Pay Electricity${numericAmount >= 100 ? ` (${formatNaira(numericAmount)})` : ''}`}
//             </Text>
//           </TouchableOpacity>

//           {/* Receipt */}
//           {lastReceipt && (
//             <View style={styles.receiptBox}>
//               <View style={styles.receiptLine}>
//                 <Text style={styles.receiptBold}>Service</Text>
//                 <Text style={styles.receiptValue}>{lastReceipt.service}</Text>
//               </View>
//               {lastReceipt.customer_name ? (
//                 <View style={styles.receiptLine}>
//                   <Text style={styles.receiptBold}>Customer</Text>
//                   <Text style={styles.receiptValue}>{lastReceipt.customer_name}</Text>
//                 </View>
//               ) : null}
//               {lastReceipt.token ? (
//                 <View style={styles.receiptLine}>
//                   <Text style={styles.receiptBold}>Token</Text>
//                   <Text style={styles.receiptValue}>{lastReceipt.token}</Text>
//                 </View>
//               ) : null}
//               <View style={styles.receiptLine}>
//                 <Text style={styles.receiptBold}>Amount</Text>
//                 <Text style={styles.receiptValue}>
//                   {formatNaira(lastReceipt.amount)}
//                 </Text>
//               </View>
//               <View style={styles.receiptLine}>
//                 <Text style={styles.receiptBold}>New Balance</Text>
//                 <Text style={styles.receiptValue}>
//                   {formatNaira(lastReceipt.final_balance)}
//                 </Text>
//               </View>
//               <View style={styles.receiptLine}>
//                 <Text style={styles.receiptBold}>Reference</Text>
//                 <Text style={styles.receiptValue}>{lastReceipt.reference}</Text>
//               </View>
//             </View>
//           )}

//           {/* Back to Dashboard */}
//           <Pressable onPress={handleBackToHome} style={styles.backButton}>
//             <Ionicons name="arrow-back" size={22} color="#0B1B48" />
//             <Text style={styles.backButtonText}>Back to Dashboard</Text>
//           </Pressable>
//         </View>
//       </ScrollView>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   safeArea: {
//     flex: 1,
//     backgroundColor: '#f8fafc',
//   },
//   scrollContent: {
//     padding: 10,
//     gap: 10,
//     paddingTop:40
//   },
//   card: {
//     backgroundColor: '#ffffff',
//     // borderWidth: 1,
//     borderColor: '#e2e8f0',
//     borderRadius: 5,
//     padding: 10,
//     gap: 10,
//   },
//   headerRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     gap: 10,
//   },
//   titleRow: {
//     flex: 1,
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 6,
//   },
//   title: {
//     flex: 1,
//     fontSize: 15,
//     fontWeight: '700',
//     // color: '#0f172a',
//     color:"#2563eb"
//   },
//   balanceBadge: {
//     backgroundColor: '#eff6ff',
//     borderWidth: 1,
//     borderColor: '#bfdbfe',
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 4,
//   },
//   balanceText: {
//     color: '#1d4ed8',
//     fontSize: 12,
//     fontWeight: '700',
//   },
//   errorText: {
//     fontSize: 11,
//     fontWeight: '600',
//     color: '#dc2626',
//   },
//   fieldGroup: {
//     gap: 4,
//   },
//   label: {
//     fontSize: 12,
//     fontWeight: '600',
//     color: '#334155',
//   },
//   discoGrid: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     gap: 10,
//   },
//   discoChip: {
//     paddingHorizontal: 10,
//     paddingVertical: 8,
//     borderRadius: 4,
//     borderWidth: 1,
//     borderColor: '#cbd5e1',
//     backgroundColor: '#ffffff',
//   },
//   discoChipActive: {
//     borderColor: '#2563eb',
//     backgroundColor: '#2563eb',
//   },
//   discoChipText: {
//     fontSize: 11,
//     fontWeight: '700',
//     color: '#0f172a',
//   },
//   discoChipTextActive: {
//     color: '#ffffff',
//   },
//   typeGrid: {
//     flexDirection: 'row',
//     gap: 10,
//   },
//   typeButton: {
//     flex: 1,
//     padding: 10,
//     borderRadius: 4,
//     borderWidth: 1,
//     borderColor: '#cbd5e1',
//     backgroundColor: '#ffffff',
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   typeButtonActive: {
//     borderColor: '#2563eb',
//     backgroundColor: '#2563eb',
//   },
//   typeButtonText: {
//     fontSize: 12,
//     fontWeight: '700',
//     color: '#0f172a',
//   },
//   typeButtonTextActive: {
//     color: '#ffffff',
//   },
//   meterRow: {
//     flexDirection: 'row',
//     gap: 10,
//     alignItems: 'center',
//   },
//   input: {
//     padding: 10,
//     borderWidth: 1,
//     borderColor: '#cbd5e1',
//     borderRadius: 4,
//     fontSize: 13,
//     color: '#0f172a',
//     backgroundColor: '#ffffff',
//   },
//   meterInput: {
//     flex: 1,
//   },
//   verifyButton: {
//     padding: 10,
//     borderRadius: 4,
//     borderWidth: 1,
//     borderColor: '#0284c7',
//     backgroundColor: '#0284c7',
//     justifyContent: 'center',
//     alignItems: 'center',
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
//     borderRadius: 4,
//     borderWidth: 1,
//     borderColor: '#bae6fd',
//     backgroundColor: '#f0f9ff',
//   },
//   verifiedText: {
//     color: '#0369a1',
//     fontSize: 12,
//     fontWeight: '600',
//   },
//   quickAmountRow: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     gap: 10,
//     marginTop: 4,
//   },
//   amountChip: {
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 4,
//     borderWidth: 1,
//     borderColor: '#cbd5e1',
//     backgroundColor: '#f8fafc',
//   },
//   amountChipSelected: {
//     borderColor: '#2563eb',
//     backgroundColor: '#dbeafe',
//   },
//   amountChipText: {
//     fontSize: 11,
//     fontWeight: '600',
//     color: '#334155',
//   },
//   amountChipTextSelected: {
//     color: '#1e40af',
//   },
//   submitButton: {
//     width: '100%',
//     padding: 10,
//     borderRadius: 4,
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
//   receiptBox: {
//     padding: 10,
//     borderRadius: 4,
//     borderWidth: 1,
//     borderColor: '#86efac',
//     backgroundColor: '#f0fdf4',
//     gap: 2,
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
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useApp } from '@/context/AppContext';

interface DiscoPlan {
  code: string;
  name: string;
}

interface PriceItem {
  id: string | number;
  price: number | string;
}

interface ElectricityReceipt {
  id: string;
  reference: string;
  service: string;
  recipient: string;
  customer_name?: string;
  token?: string;
  recharge_amount?: number;
  service_fee?: number;
  amount: number;
  initial_balance: number;
  final_balance: number;
  status: string;
  created_at: string;
}

type AlertVariant = 'success' | 'error' | 'warning' | 'info';

interface CustomAlertState {
  visible: boolean;
  variant: AlertVariant;
  title: string;
  message: string;
}

const MIN_RECHARGE_AMOUNT = 600;
const MAX_RECHARGE_AMOUNT = 500000;

const DISCO_PLANS: DiscoPlan[] = [
  { code: 'ikeja-electric', name: 'Ikeja Electric (IKEDC)' },
  { code: 'eko-electric', name: 'Eko Electric (EKEDC)' },
  { code: 'abuja-electric', name: 'Abuja Electric (AEDC)' },
  { code: 'ibadan-electric', name: 'Ibadan Electric (IBEDC)' },
  { code: 'enugu-electric', name: 'Enugu Electric (EEDC)' },
  { code: 'portharcourt-electric', name: 'Port Harcourt Electric (PHED)' },
  { code: 'kano-electric', name: 'Kano Electric (KEDCO)' },
  { code: 'kaduna-electric', name: 'Kaduna Electric (KAEDCO)' },
  { code: 'benin-electric', name: 'Benin Electric (BEDC)' },
  { code: 'jos-electric', name: 'Jos Electric (JED)' },
  { code: 'yola-electric', name: 'Yola Electric (YEDC)' },
];

const QUICK_AMOUNTS: number[] = [600, 1000, 2000, 5000, 10000, 20000];

const formatNaira = (value: number | string = 0): string =>
  `₦${Number(value || 0).toLocaleString('en-NG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const ALERT_THEME: Record<
  AlertVariant,
  {
    icon: React.ComponentProps<typeof Ionicons>['name'];
    color: string;
    bg: string;
    border: string;
  }
> = {
  success: {
    icon: 'checkmark-circle',
    color: '#16a34a',
    bg: '#f0fdf4',
    border: '#86efac',
  },
  error: {
    icon: 'close-circle',
    color: '#dc2626',
    bg: '#fef2f2',
    border: '#fecaca',
  },
  warning: {
    icon: 'warning',
    color: '#d97706',
    bg: '#fffbeb',
    border: '#fde68a',
  },
  info: {
    icon: 'information-circle',
    color: '#2563eb',
    bg: '#eff6ff',
    border: '#bfdbfe',
  },
};

export default function PeyflexElectricityRechargeNative(): React.JSX.Element {
  const { api_url, user, prices, fetchUserProfileById } = useApp() as {
    api_url?: string;
    user?: { id?: number | string };
    prices?: PriceItem[];
    fetchUserProfileById?: (id: number | string) => Promise<void> | void;
  };
  const router = useRouter();

  const userId = user?.id;
  const cleanApiUrl = api_url ? api_url.replace(/\/+$/, '') : '';
  const apiBaseUrl = cleanApiUrl ? `${cleanApiUrl}/peyflex` : '';

  const [plan, setPlan] = useState<string>('ikeja-electric');
  const [meterType, setMeterType] = useState<'prepaid' | 'postpaid'>('prepaid');
  const [meter, setMeter] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [verifying, setVerifying] = useState<boolean>(false);

  const [phone, setPhone] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [balance, setBalance] = useState<number>(0);
  const [loadingWallet, setLoadingWallet] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [lastReceipt, setLastReceipt] = useState<ElectricityReceipt | null>(null);
  const [fetchError, setFetchError] = useState<string>('');

  const [customAlert, setCustomAlert] = useState<CustomAlertState>({
    visible: false,
    variant: 'info',
    title: '',
    message: '',
  });

  const showCustomAlert = useCallback(
    (variant: AlertVariant, title: string, message: string): void => {
      setCustomAlert({
        visible: true,
        variant,
        title,
        message,
      });
    },
    []
  );

  const closeCustomAlert = useCallback((): void => {
    setCustomAlert((prev) => ({ ...prev, visible: false }));
  }, []);

  const serviceFeePrice = prices?.find((p) => String(p.id) === '45');
  const SERVICE_FEE_NAIRA = Number(serviceFeePrice?.price ?? 0);

  const loadWalletBalance = useCallback(async (): Promise<void> => {
    if (!apiBaseUrl || !userId) return;
    setLoadingWallet(true);
    setFetchError('');
    try {
      const res = await fetch(
        `${apiBaseUrl}/get_wallet_summary.php?userId=${encodeURIComponent(String(userId))}`
      );
      const text = await res.text();
      const data = JSON.parse(text);
      const rawBalance =
        data?.balance ??
        data?.wallet_balance ??
        data?.data?.balance ??
        data?.data?.wallet_balance;

      if (
        rawBalance !== undefined &&
        rawBalance !== null &&
        Number.isFinite(Number(rawBalance))
      ) {
        setBalance(Number(rawBalance));
      }
    } catch (err) {
      console.error('Failed to load wallet balance:', err);
      setFetchError('Could not load wallet summary.');
    } finally {
      setLoadingWallet(false);
    }
  }, [apiBaseUrl, userId]);

  useEffect(() => {
    loadWalletBalance();
  }, [loadWalletBalance]);

  const cleanMeter = meter.replace(/\s+/g, '');
  const cleanPhone = phone.replace(/\D/g, '');
  const numericAmount = Number(amount);
  const isValidAmountRange =
    !Number.isNaN(numericAmount) &&
    numericAmount >= MIN_RECHARGE_AMOUNT &&
    numericAmount <= MAX_RECHARGE_AMOUNT;
  const serviceFee = isValidAmountRange ? SERVICE_FEE_NAIRA : 0;
  const totalDebit = isValidAmountRange ? numericAmount + serviceFee : 0;

  const handleMeterChange = (value: string): void => {
    setMeter(value);
    setCustomerName('');
  };

  const handlePlanOrTypeChange = (
    nextPlan?: string,
    nextType?: 'prepaid' | 'postpaid'
  ): void => {
    if (nextPlan !== undefined) setPlan(nextPlan);
    if (nextType !== undefined) setMeterType(nextType);
    setCustomerName('');
  };

  const handleAmountChange = (val: string): void => {
    const cleaned = val.replace(/[^0-9.]/g, '');
    if (cleaned === '') {
      setAmount('');
      return;
    }
    const parsed = Number(cleaned);
    if (!Number.isNaN(parsed) && parsed < 0) {
      setAmount(String(MIN_RECHARGE_AMOUNT));
      return;
    }
    setAmount(cleaned);
  };

  const handleAmountBlur = (): void => {
    if (amount === '') return;
    const parsed = Number(amount);
    if (!Number.isNaN(parsed) && parsed > 0 && parsed < MIN_RECHARGE_AMOUNT) {
      setAmount(String(MIN_RECHARGE_AMOUNT));
    }
  };

  const handleVerifyMeter = async (): Promise<void> => {
    if (!cleanMeter || cleanMeter.length < 6) {
      showCustomAlert(
        'warning',
        'Meter Required',
        'Enter a valid meter number before verifying.'
      );
      return;
    }

    if (!apiBaseUrl) {
      showCustomAlert('error', 'Configuration Error', 'Missing API base URL in AppContext.');
      return;
    }

    setVerifying(true);
    setCustomerName('');
    try {
      const params = new URLSearchParams({
        identifier: 'electricity',
        meter: cleanMeter,
        plan,
        type: meterType,
      });

      const res = await fetch(`${apiBaseUrl}/verify_meter.php?${params.toString()}`);
      const text = await res.text();
      const data = JSON.parse(text);

      const resolvedName = String(
        data?.customer_name ?? data?.data?.customer_name ?? data?.data?.name ?? ''
      ).trim();

      if (!res.ok || data?.success === false || !resolvedName) {
        throw new Error(data?.error || data?.message || 'Meter verification failed.');
      }

      setCustomerName(resolvedName);
      showCustomAlert('success', 'Meter Verified', resolvedName);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to verify meter number.';
      showCustomAlert('error', 'Verification Failed', message);
    } finally {
      setVerifying(false);
    }
  };

  const validateForm = (): string | null => {
    if (!userId) {
      return 'User session missing. Please sign in again.';
    }
    if (!plan) {
      return 'Select an electricity DISCO.';
    }
    if (!cleanMeter || cleanMeter.length < 6) {
      return 'Enter a valid meter number.';
    }
    if (!customerName) {
      return 'Verify the meter number first to confirm customer name.';
    }
    if (cleanPhone.length !== 11) {
      return 'Enter a valid 11-digit phone number.';
    }
    if (!isValidAmountRange) {
      return `Enter an amount between ₦${MIN_RECHARGE_AMOUNT.toLocaleString('en-NG')} and ₦${MAX_RECHARGE_AMOUNT.toLocaleString('en-NG')}.`;
    }
    if (totalDebit > balance) {
      return `Insufficient wallet balance. You need ${formatNaira(totalDebit)} (${formatNaira(numericAmount)} meter + ${formatNaira(SERVICE_FEE_NAIRA)} fee).`;
    }
    return null;
  };

  const handleElectricityPurchase = async (): Promise<void> => {
    const validationError = validateForm();
    if (validationError) {
      showCustomAlert('warning', 'Check Details', validationError);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${apiBaseUrl}/purchase_electricity.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: Number(userId),
          identifier: 'electricity',
          meter: cleanMeter,
          plan,
          amount: numericAmount,
          service_fee: SERVICE_FEE_NAIRA,
          total_amount: totalDebit,
          type: meterType,
          phone: cleanPhone,
          customer_name: customerName,
        }),
      });

      const text = await response.text();
      const result = JSON.parse(text);

      if (!response.ok || result?.success === false) {
        throw new Error(result?.error || result?.message || 'Electricity recharge failed.');
      }

      const updatedBalance =
        typeof result?.new_balance === 'number'
          ? result.new_balance
          : typeof result?.balance === 'number'
          ? result.balance
          : Math.max(0, balance - totalDebit);

      setBalance(updatedBalance);

      if (typeof fetchUserProfileById === 'function' && userId) {
        await fetchUserProfileById(userId);
      }

      const txRecord: ElectricityReceipt = result?.transaction || {
        id: Date.now().toString(),
        reference: String(result?.reference || Date.now()),
        service: `${plan.toUpperCase()} (${meterType.toUpperCase()}) Meter ${cleanMeter}`,
        recipient: cleanMeter,
        customer_name: customerName,
        token: result?.token || '',
        recharge_amount: numericAmount,
        service_fee: SERVICE_FEE_NAIRA,
        amount: totalDebit,
        initial_balance: balance,
        final_balance: updatedBalance,
        status: 'success',
        created_at: new Date().toISOString(),
      };

      setLastReceipt(txRecord);
      setAmount('');

      showCustomAlert(
        'success',
        'Electricity Recharged',
        txRecord.token
          ? `Token: ${txRecord.token}`
          : `${formatNaira(numericAmount)} applied to meter ${cleanMeter} (Total charged: ${formatNaira(totalDebit)})`
      );
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to process electricity recharge right now.';
      showCustomAlert('error', 'Recharge Failed', message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleBackToHome = (): void => {
    router.replace('/(tabs)/home');
  };

  const activeAlertTheme = ALERT_THEME[customAlert.variant];

  return (
    <SafeAreaView style={styles.safeArea}>
      <Modal
        visible={customAlert.visible}
        transparent
        animationType="fade"
        onRequestClose={closeCustomAlert}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.alertCard,
              {
                backgroundColor: activeAlertTheme.bg,
                borderColor: activeAlertTheme.border,
              },
            ]}
          >
            <View style={styles.alertHeader}>
              <Ionicons
                name={activeAlertTheme.icon}
                size={22}
                color={activeAlertTheme.color}
              />
              <Text style={[styles.alertTitle, { color: activeAlertTheme.color }]}>
                {customAlert.title}
              </Text>
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={closeCustomAlert}
                style={styles.alertCloseIconBtn}
              >
                <Ionicons name="close" size={18} color="#334155" />
              </TouchableOpacity>
            </View>

            <Text style={styles.alertMessage}>{customAlert.message}</Text>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={closeCustomAlert}
              style={[styles.alertActionBtn, { backgroundColor: activeAlertTheme.color }]}
            >
              <Text style={styles.alertActionText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <View style={styles.titleRow}>
              <Ionicons name="flash-outline" size={18} color="#2563eb" />
              <Text style={styles.title}>Electricity Meter Top-Up</Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={loadWalletBalance}
              style={styles.balanceBadge}
            >
              <Text style={styles.balanceText}>
                {loadingWallet ? 'Loading...' : `Wallet: ${formatNaira(balance)}`}
              </Text>
            </TouchableOpacity>
          </View>

          {fetchError ? (
            <Text style={styles.errorText}>{fetchError}</Text>
          ) : null}

          {/* Electricity Provider (DISCO) */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Electricity Provider (DISCO)</Text>
            <View style={styles.discoGrid}>
              {DISCO_PLANS.map((disco) => {
                const active = plan === disco.code;
                return (
                  <TouchableOpacity
                    key={disco.code}
                    activeOpacity={0.75}
                    onPress={() => handlePlanOrTypeChange(disco.code, undefined)}
                    style={[
                      styles.discoChip,
                      active && styles.discoChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.discoChipText,
                        active && styles.discoChipTextActive,
                      ]}
                      numberOfLines={1}
                    >
                      {disco.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Meter Type */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Meter Type</Text>
            <View style={styles.typeGrid}>
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => handlePlanOrTypeChange(undefined, 'prepaid')}
                style={[
                  styles.typeButton,
                  meterType === 'prepaid' && styles.typeButtonActive,
                ]}
              >
                <Text
                  style={[
                    styles.typeButtonText,
                    meterType === 'prepaid' && styles.typeButtonTextActive,
                  ]}
                >
                  PREPAID
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => handlePlanOrTypeChange(undefined, 'postpaid')}
                style={[
                  styles.typeButton,
                  meterType === 'postpaid' && styles.typeButtonActive,
                ]}
              >
                <Text
                  style={[
                    styles.typeButtonText,
                    meterType === 'postpaid' && styles.typeButtonTextActive,
                  ]}
                >
                  POSTPAID
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Meter Number & Verify */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Meter Number</Text>
            <View style={styles.meterRow}>
              <TextInput
                style={[styles.input, styles.meterInput]}
                keyboardType="number-pad"
                placeholder="Enter meter number"
                placeholderTextColor="#94a3b8"
                value={meter}
                onChangeText={handleMeterChange}
              />
              <TouchableOpacity
                activeOpacity={0.75}
                disabled={verifying}
                onPress={handleVerifyMeter}
                style={[
                  styles.verifyButton,
                  verifying && styles.buttonDisabled,
                ]}
              >
                {verifying ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Text style={styles.verifyButtonText}>Verify Meter</Text>
                )}
              </TouchableOpacity>
            </View>
            {customerName ? (
              <View style={styles.verifiedBox}>
                <Text style={styles.verifiedText}>Customer: {customerName}</Text>
              </View>
            ) : null}
          </View>

          {/* Customer Phone Number */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Customer Phone Number (11 digits)</Text>
            <TextInput
              style={styles.input}
              keyboardType="number-pad"
              maxLength={11}
              placeholder="08012345678"
              placeholderTextColor="#94a3b8"
              value={phone}
              onChangeText={(val: string) => setPhone(val.replace(/\D/g, ''))}
            />
          </View>

          {/* Amount */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label} >Meter Amount (Min ₦600 - Max ₦500,000)</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              placeholder="Enter amount (min ₦600)"
              placeholderTextColor="#94a3b8"
              value={amount}
              onChangeText={handleAmountChange}
              onBlur={handleAmountBlur}
            />
            <View style={styles.quickAmountRow}>
              {QUICK_AMOUNTS.map((preset) => {
                const selected = numericAmount === preset;
                return (
                  <TouchableOpacity
                    key={preset}
                    activeOpacity={0.75}
                    onPress={() => setAmount(String(preset))}
                    style={[
                      styles.amountChip,
                      selected && styles.amountChipSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.amountChipText,
                        selected && styles.amountChipTextSelected,
                      ]}
                    >
                      ₦{preset.toLocaleString('en-NG')}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Fee & Total Breakdown */}
          {isValidAmountRange && (
            <View style={styles.breakdownBox}>
              <View style={styles.breakdownLine}>
                <Text style={styles.breakdownLabel}>Meter Recharge Amount</Text>
                <Text style={styles.breakdownValue}>{formatNaira(numericAmount)}</Text>
              </View>
              <View style={styles.breakdownLine}>
                <Text style={styles.breakdownLabel}>Service Fee</Text>
                <Text style={styles.breakdownValue}>{formatNaira(SERVICE_FEE_NAIRA)}</Text>
              </View>
              <View style={styles.breakdownLine}>
                <Text style={styles.breakdownBold}>Total Wallet Charge</Text>
                <Text style={styles.breakdownBold}>{formatNaira(totalDebit)}</Text>
              </View>
            </View>
          )}

          {/* Submit */}
          <TouchableOpacity
            activeOpacity={0.8}
            disabled={submitting || !customerName}
            onPress={handleElectricityPurchase}
            style={[
              styles.submitButton,
              (submitting || !customerName) && styles.submitButtonDisabled,
            ]}
          >
            <Text style={styles.submitButtonText}>
              {submitting
                ? 'Processing Recharge...'
                : `Pay Electricity${isValidAmountRange ? ` (${formatNaira(totalDebit)})` : ''}`}
            </Text>
          </TouchableOpacity>

          {/* Receipt */}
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
              {lastReceipt.token ? (
                <View style={styles.receiptLine}>
                  <Text style={styles.receiptBold}>Token</Text>
                  <Text style={styles.receiptValue}>{lastReceipt.token}</Text>
                </View>
              ) : null}
              {lastReceipt.recharge_amount !== undefined ? (
                <View style={styles.receiptLine}>
                  <Text style={styles.receiptBold}>Meter Value</Text>
                  <Text style={styles.receiptValue}>
                    {formatNaira(lastReceipt.recharge_amount)}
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

          {/* Back to Dashboard */}
          <Pressable onPress={handleBackToHome} style={styles.backButton}>
            <Ionicons name="arrow-back" size={22} color="#0B1B48" />
            <Text style={styles.backButtonText}>Back to Dashboard</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
  },
  alertCard: {
    width: '100%',
    maxWidth: 380,
    borderWidth: 1,
    borderRadius: 6,
    padding: 10,
    gap: 8,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  alertTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
  },
  alertCloseIconBtn: {
    padding: 4,
    borderRadius: 4,
  },
  alertMessage: {
    fontSize: 13,
    lineHeight: 19,
    color: '#0f172a',
    fontWeight: '500',
  },
  alertActionBtn: {
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  alertActionText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  scrollContent: {
    padding: 10,
    gap: 10,
    paddingTop: 40,
  },
  card: {
    backgroundColor: '#ffffff',
    borderColor: '#e2e8f0',
    borderRadius: 5,
    padding: 10,
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  titleRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  title: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: '#2563eb',
  },
  balanceBadge: {
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
  },
  balanceText: {
    color: '#1d4ed8',
    fontSize: 12,
    fontWeight: '700',
  },
  errorText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#dc2626',
  },
  fieldGroup: {
    gap: 4,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  discoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  discoChip: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
  },
  discoChipActive: {
    borderColor: '#2563eb',
    backgroundColor: '#2563eb',
  },
  discoChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
  },
  discoChipTextActive: {
    color: '#ffffff',
  },
  typeGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  typeButton: {
    flex: 1,
    padding: 10,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeButtonActive: {
    borderColor: '#2563eb',
    backgroundColor: '#2563eb',
  },
  typeButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  typeButtonTextActive: {
    color: '#ffffff',
  },
  meterRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  input: {
    padding: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 4,
    fontSize: 13,
    color: '#0f172a',
    backgroundColor: '#ffffff',
  },
  meterInput: {
    flex: 1,
  },
  verifyButton: {
    padding: 10,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#0284c7',
    backgroundColor: '#0284c7',
    justifyContent: 'center',
    alignItems: 'center',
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
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#bae6fd',
    backgroundColor: '#f0f9ff',
  },
  verifiedText: {
    color: '#0369a1',
    fontSize: 12,
    fontWeight: '600',
  },
  quickAmountRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 4,
  },
  amountChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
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
  breakdownBox: {
    padding: 10,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#f8fafc',
    gap: 2,
  },
  breakdownLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  breakdownLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#334155',
  },
  breakdownValue: {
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
    padding: 10,
    borderRadius: 4,
    backgroundColor: '#2563eb',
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
  receiptBox: {
    padding: 10,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#86efac',
    backgroundColor: '#f0fdf4',
    gap: 2,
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
});