// import React, { useCallback, useContext, useEffect, useState } from 'react';
// import {
//   ActivityIndicator,
//   Alert,
//   SafeAreaView,
//   ScrollView,
//   StyleSheet,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   View,
//   Pressable,
// } from 'react-native';
// import { useApp } from '@/context/AppContext';
// import { Ionicons } from '@expo/vector-icons';
// import { useRouter } from 'expo-router';

// interface BetCompany {
//   label: string;
//   code: string;
// }

// interface BetReceipt {
//   id: string;
//   reference: string;
//   service: string;
//   recipient: string;
//   customer_name?: string;
//   amount: number;
//   initial_balance: number;
//   final_balance: number;
//   status: string;
//   created_at: string;
// }

// interface AppContextValue {
//   api_url?: string;
//   user?: {
//     id?: number | string;
//   } | null;
// }

// const DEFAULT_COMPANIES: BetCompany[] = [
//   { label: 'SportyBet', code: 'sportybet' },
//   { label: 'Bet9ja', code: 'bet9ja' },
//   { label: '1xBet', code: '1xbet' },
//   { label: 'BetKing', code: 'betking' },
//   { label: 'MSport', code: 'msport' },
//   { label: 'BetWay', code: 'betway' },
// ];

// const QUICK_AMOUNTS: number[] = [500, 1000, 2000, 5000, 10000, 20000];

// const formatNaira = (value: number | string = 0): string =>
//   `₦${Number(value || 0).toLocaleString('en-NG', {
//     minimumFractionDigits: 2,
//     maximumFractionDigits: 2,
//   })}`;

// const resolveVerifiedLabel = (rawName: unknown, fallbackId: string): string => {
//   const cleaned = String(rawName || '').trim();
//   if (!cleaned || cleaned.toLowerCase() === 'unknown') {
//     return `Verified ID (${fallbackId})`;
//   }
//   return cleaned;
// };

// export default function PeyflexBettingRechargeNative(): React.JSX.Element {
//     const { api_url, user, fetchUserProfileById } = useApp();
//   const userId = user?.id;
//   const cleanApiUrl = api_url ? api_url.replace(/\/+$/, '') : '';
//   const apiBaseUrl = cleanApiUrl ? `${cleanApiUrl}/peyflex` : '';
//     const router = useRouter();

//   const [companies, setCompanies] = useState<BetCompany[]>(DEFAULT_COMPANIES);
//   const [selectedCompany, setSelectedCompany] = useState<string>('sportybet');
//   const [loadingCompanies, setLoadingCompanies] = useState<boolean>(false);

//   const [customerId, setCustomerId] = useState<string>('');
//   const [customerName, setCustomerName] = useState<string>('');
//   const [isVerified, setIsVerified] = useState<boolean>(false);
//   const [verifying, setVerifying] = useState<boolean>(false);

//   const [amount, setAmount] = useState<string>('');
//   const [balance, setBalance] = useState<number>(0);
//   const [loadingWallet, setLoadingWallet] = useState<boolean>(false);
//   const [submitting, setSubmitting] = useState<boolean>(false);
//   const [lastReceipt, setLastReceipt] = useState<BetReceipt | null>(null);

//   const loadCompanies = useCallback(async (): Promise<void> => {
//     if (!apiBaseUrl) return;
//     setLoadingCompanies(true);
//     try {
//       const res = await fetch(`${apiBaseUrl}/get_bet_companies.php`);
//       const text = await res.text();
//       const data = JSON.parse(text);
//       const list: BetCompany[] = Array.isArray(data?.companies)
//         ? data.companies
//         : Array.isArray(data?.data)
//         ? data.data
//         : [];

//       if (list.length > 0) {
//         setCompanies(list);
//         setSelectedCompany((prev) =>
//           list.some((c) => String(c.code) === prev) ? prev : String(list[0].code)
//         );
//       }
//     } catch (err) {
//       console.error('Failed to load betting companies:', err);
//     } finally {
//       setLoadingCompanies(false);
//     }
//   }, [apiBaseUrl]);

//   const loadWalletBalance = useCallback(async (): Promise<void> => {
//     if (!apiBaseUrl || !userId) return;
//     setLoadingWallet(true);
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
//     } finally {
//       setLoadingWallet(false);
//     }
//   }, [apiBaseUrl, userId]);

//   useEffect(() => {
//     loadCompanies();
//     loadWalletBalance();
//   }, [loadCompanies, loadWalletBalance]);

//   const activeCompanyObj: BetCompany =
//     companies.find((c) => String(c.code) === selectedCompany) || {
//       code: selectedCompany,
//       label: selectedCompany.toUpperCase(),
//     };
//   const cleanCustomerId = customerId.trim();
//   const numericAmount = Number(amount);

//   const handleCompanyChange = (val: string): void => {
//     setSelectedCompany(val);
//     setCustomerName('');
//     setIsVerified(false);
//   };

//   const handleCustomerIdChange = (val: string): void => {
//     setCustomerId(val);
//     setCustomerName('');
//     setIsVerified(false);
//   };

//   const handleVerifyAccount = async (): Promise<void> => {
//     if (!cleanCustomerId) {
//       Alert.alert(
//         'Customer ID Required',
//         'Enter a betting customer ID / phone number first.'
//       );
//       return;
//     }

//     if (!apiBaseUrl) {
//       Alert.alert('Configuration Error', 'Missing API base URL in Context.');
//       return;
//     }

//     setVerifying(true);
//     setCustomerName('');
//     setIsVerified(false);
//     try {
//       const res = await fetch(`${apiBaseUrl}/verify_bet_account.php`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           betting_company: activeCompanyObj.label || activeCompanyObj.code,
//           customer_id: cleanCustomerId,
//         }),
//       });

//       const text = await res.text();
//       const data = JSON.parse(text);

//       if (!res.ok || data?.success === false) {
//         throw new Error(data?.error || data?.message || 'Bet account verification failed.');
//       }

//       const resolvedName = resolveVerifiedLabel(
//         data?.customer_name ?? data?.data?.name,
//         cleanCustomerId
//       );
//       setCustomerName(resolvedName);
//       setIsVerified(true);

//       Alert.alert('Account Verified', `${activeCompanyObj.label}: ${resolvedName}`);
//     } catch (err: unknown) {
//       const message =
//         err instanceof Error ? err.message : 'Unable to verify betting account.';
//       Alert.alert('Verification Failed', message);
//     } finally {
//       setVerifying(false);
//     }
//   };

//   const validateForm = (): string | null => {
//     if (!userId) {
//       return 'User session missing. Please sign in again.';
//     }
//     if (!selectedCompany) {
//       return 'Select a betting platform.';
//     }
//     if (!cleanCustomerId) {
//       return 'Enter a valid betting customer ID.';
//     }
//     if (!isVerified) {
//       return 'Verify the betting customer ID before funding.';
//     }
//     if (!numericAmount || numericAmount < 100 || numericAmount > 500000) {
//       return 'Enter an amount between ₦100 and ₦500,000.';
//     }
//     if (numericAmount > balance) {
//       return 'Insufficient wallet balance for this bet funding.';
//     }
//     return null;
//   };

//   const handleBetFunding = async (): Promise<void> => {
//     const validationError = validateForm();
//     if (validationError) {
//       Alert.alert('Check Details', validationError);
//       return;
//     }

//     setSubmitting(true);
//     try {
//       const response = await fetch(`${apiBaseUrl}/purchase_bet.php`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           userId: Number(userId),
//           betting_company: selectedCompany,
//           company_label: activeCompanyObj.label || selectedCompany.toUpperCase(),
//           customer_id: cleanCustomerId,
//           customer_name: customerName,
//           amount: numericAmount,
//         }),
//       });

//       const text = await response.text();
//       const result = JSON.parse(text);

//       if (!response.ok || result?.success === false) {
//         throw new Error(result?.error || result?.message || 'Bet funding failed.');
//       }

//       const updatedBalance =
//         typeof result?.new_balance === 'number'
//           ? result.new_balance
//           : typeof result?.balance === 'number'
//           ? result.balance
//           : Math.max(0, balance - numericAmount);

//       setBalance(updatedBalance);

//       const txRecord: BetReceipt = result?.transaction || {
//         id: Date.now().toString(),
//         reference: String(result?.reference || Date.now()),
//         service: `${activeCompanyObj.label} Bet Funding (${cleanCustomerId})`,
//         recipient: cleanCustomerId,
//         customer_name: customerName,
//         amount: numericAmount,
//         initial_balance: balance,
//         final_balance: updatedBalance,
//         status: 'success',
//         created_at: new Date().toISOString(),
//       };

//       setLastReceipt(txRecord);
//       setAmount('');

//       Alert.alert(
//         'Bet Wallet Funded',
//         `${formatNaira(txRecord.amount)} sent to ${activeCompanyObj.label} (${cleanCustomerId})`
//       );
//     } catch (err: unknown) {
//       const message =
//         err instanceof Error ? err.message : 'Unable to fund betting wallet right now.';
//       Alert.alert('Funding Failed', message);
//     } finally {
//       setSubmitting(false);
//     }
//   };

//    const handleBackToHome = () => router.replace('/(tabs)/home');

//   return (
//     <SafeAreaView style={styles.safeArea}>
//       <ScrollView
//         contentContainerStyle={styles.scrollContent}
//         keyboardShouldPersistTaps="handled"
//         showsVerticalScrollIndicator={false}
//       >
//         <View style={styles.card}>
//           <View style={styles.headerRow}>
//             <Text style={styles.title}>Betting Wallet Top-Up</Text>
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

//           {/* Betting Company */}
//           <View style={styles.fieldGroup}>
//             <Text style={styles.label}>Betting Company</Text>
//             {loadingCompanies ? (
//               <View style={styles.loadingRow}>
//                 <ActivityIndicator size="small" color="#2563eb" />
//                 <Text style={styles.helperText}>Loading betting companies...</Text>
//               </View>
//             ) : (
//               <View style={styles.companyGrid}>
//                 {companies.map((comp) => {
//                   const codeStr = String(comp.code);
//                   const active = selectedCompany === codeStr;
//                   return (
//                     <TouchableOpacity
//                       key={codeStr}
//                       activeOpacity={0.75}
//                       onPress={() => handleCompanyChange(codeStr)}
//                       style={[
//                         styles.companyChip,
//                         active && styles.companyChipActive,
//                       ]}
//                     >
//                       <Text
//                         style={[
//                           styles.companyChipText,
//                           active && styles.companyChipTextActive,
//                         ]}
//                       >
//                         {comp.label}
//                       </Text>
//                     </TouchableOpacity>
//                   );
//                 })}
//               </View>
//             )}
//           </View>

//           {/* Customer ID & Verify */}
//           <View style={styles.fieldGroup}>
//             <Text style={styles.label}>Customer ID / User ID</Text>
//             <View style={styles.verifyRow}>
//               <TextInput
//                 style={[styles.input, styles.verifyInput]}
//                 placeholder="Enter customer ID (e.g. 08105867169)"
//                 placeholderTextColor="#94a3b8"
//                 value={customerId}
//                 onChangeText={handleCustomerIdChange}
//               />
//               <TouchableOpacity
//                 activeOpacity={0.75}
//                 disabled={verifying}
//                 onPress={handleVerifyAccount}
//                 style={[
//                   styles.verifyButton,
//                   verifying && styles.buttonDisabled,
//                 ]}
//               >
//                 <Text style={styles.verifyButtonText}>
//                   {verifying ? 'Verifying...' : 'Verify ID'}
//                 </Text>
//               </TouchableOpacity>
//             </View>

//             {isVerified && (
//               <View style={styles.verifiedBox}>
//                 <Text style={styles.verifiedText}>
//                   {customerName} • {activeCompanyObj.label}
//                 </Text>
//               </View>
//             )}
//           </View>

//           {/* Amount */}
//           <View style={styles.fieldGroup}>
//             <Text style={styles.label}>Amount (₦100 - ₦500,000)</Text>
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
//             disabled={submitting || !isVerified}
//             onPress={handleBetFunding}
//             style={[
//               styles.submitButton,
//               (submitting || !isVerified) && styles.submitButtonDisabled,
//             ]}
//           >
//             <Text style={styles.submitButtonText}>
//               {submitting
//                 ? 'Funding Bet Account...'
//                 : `Fund Bet Wallet${numericAmount >= 100 ? ` (${formatNaira(numericAmount)})` : ''}`}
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
//                   <Text style={styles.receiptBold}>Account Status</Text>
//                   <Text style={styles.receiptValue}>{lastReceipt.customer_name}</Text>
//                 </View>
//               ) : null}
//               <View style={styles.receiptLine}>
//                 <Text style={styles.receiptBold}>Customer ID</Text>
//                 <Text style={styles.receiptValue}>{lastReceipt.recipient}</Text>
//               </View>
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


//              <Pressable onPress={handleBackToHome} style={styles.backButton}>
//               <Ionicons name="arrow-back" size={22} color="#0B1B48" />
//               <Text style={styles.backButtonText}>Back to Dashboard</Text>
//             </Pressable>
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
//   fieldGroup: {
//     gap: 4,
//   },
//   label: {
//     fontSize: 12,
//     fontWeight: '600',
//     color: '#334155',
//   },
//   loadingRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 6,
//     paddingVertical: 4,
//   },
//   helperText: {
//     fontSize: 11,
//     color: '#64748b',
//   },
//   companyGrid: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     gap: 10,
//   },
//   companyChip: {
//     paddingHorizontal: 10,
//     paddingVertical: 8,
//     borderRadius: 4,
//     borderWidth: 1,
//     borderColor: '#cbd5e1',
//     backgroundColor: '#ffffff',
//   },
//   companyChipActive: {
//     borderColor: '#2563eb',
//     backgroundColor: '#2563eb',
//   },
//   companyChipText: {
//     fontSize: 11,
//     fontWeight: '700',
//     color: '#0f172a',
//   },
//   companyChipTextActive: {
//     color: '#ffffff',
//   },
//   verifyRow: {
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
//   verifyInput: {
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

//    backButton: {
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
  Alert,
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

interface BetCompany {
  label: string;
  code: string;
}

interface PriceItem {
  id: string | number;
  price: number | string;
}

interface BetReceipt {
  id: string;
  reference: string;
  service: string;
  recipient: string;
  customer_name?: string;
  funding_amount?: number;
  service_fee?: number;
  amount: number;
  initial_balance: number;
  final_balance: number;
  status: string;
  created_at: string;
}

const DEFAULT_COMPANIES: BetCompany[] = [
  { label: 'SportyBet', code: 'sportybet' },
  { label: 'Bet9ja', code: 'bet9ja' },
  { label: '1xBet', code: '1xbet' },
  { label: 'BetKing', code: 'betking' },
  { label: 'MSport', code: 'msport' },
  { label: 'BetWay', code: 'betway' },
];

const QUICK_AMOUNTS: number[] = [500, 1000, 2000, 5000, 10000, 20000];

const formatNaira = (value: number | string = 0): string =>
  `₦${Number(value || 0).toLocaleString('en-NG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const resolveVerifiedLabel = (rawName: unknown, fallbackId: string): string => {
  const cleaned = String(rawName || '').trim();
  if (!cleaned || cleaned.toLowerCase() === 'unknown') {
    return `Verified ID (${fallbackId})`;
  }
  return cleaned;
};

export default function PeyflexBettingRechargeNative(): React.JSX.Element {
  const { api_url, user, prices } = useApp() as {
    api_url?: string;
    user?: { id?: number | string } | null;
    prices?: PriceItem[];
  };

  const userId = user?.id;
  const cleanApiUrl = api_url ? api_url.replace(/\/+$/, '') : '';
  const apiBaseUrl = cleanApiUrl ? `${cleanApiUrl}/peyflex` : '';
  const router = useRouter();

  const lowFee = prices?.find((p) => String(p.id) === '47');
  const highFee = prices?.find((p) => String(p.id) === '48');

  // Fee logic: uses price id "47" below ₦1,000, and id "48" for ₦1,000 and above
  const getBetServiceFee = (amountValue: number): number => {
    const num = Number(amountValue);
    if (!Number.isFinite(num) || num <= 0) return 0;
    const rawFee = num < 1000 ? lowFee?.price : highFee?.price;
    const parsedFee = Number(rawFee);
    return Number.isFinite(parsedFee) ? parsedFee : 0;
  };

  const [companies, setCompanies] = useState<BetCompany[]>(DEFAULT_COMPANIES);
  const [selectedCompany, setSelectedCompany] = useState<string>('sportybet');
  const [loadingCompanies, setLoadingCompanies] = useState<boolean>(false);

  const [customerId, setCustomerId] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [isVerified, setIsVerified] = useState<boolean>(false);
  const [verifying, setVerifying] = useState<boolean>(false);

  const [amount, setAmount] = useState<string>('');
  const [balance, setBalance] = useState<number>(0);
  const [loadingWallet, setLoadingWallet] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [lastReceipt, setLastReceipt] = useState<BetReceipt | null>(null);

  const loadCompanies = useCallback(async (): Promise<void> => {
    if (!apiBaseUrl) return;
    setLoadingCompanies(true);
    try {
      const res = await fetch(`${apiBaseUrl}/get_bet_companies.php`, {
        cache: 'no-store',
      });
      const text = await res.text();
      const data = JSON.parse(text);
      const list: BetCompany[] = Array.isArray(data?.companies)
        ? data.companies
        : Array.isArray(data?.data)
        ? data.data
        : [];

      if (list.length > 0) {
        setCompanies(list);
        setSelectedCompany((prev) =>
          list.some((c) => String(c.code) === prev) ? prev : String(list[0].code)
        );
      }
    } catch (err) {
      console.error('Failed to load betting companies:', err);
    } finally {
      setLoadingCompanies(false);
    }
  }, [apiBaseUrl]);

  const loadWalletBalance = useCallback(async (): Promise<void> => {
    if (!apiBaseUrl || !userId) return;
    setLoadingWallet(true);
    try {
      const res = await fetch(
        `${apiBaseUrl}/get_wallet_summary.php?userId=${encodeURIComponent(String(userId))}`,
        { cache: 'no-store' }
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
    } finally {
      setLoadingWallet(false);
    }
  }, [apiBaseUrl, userId]);

  useEffect(() => {
    loadCompanies();
    loadWalletBalance();
  }, [loadCompanies, loadWalletBalance]);

  const activeCompanyObj: BetCompany =
    companies.find((c) => String(c.code) === selectedCompany) || {
      code: selectedCompany,
      label: selectedCompany.toUpperCase(),
    };

  const cleanCustomerId = customerId.trim();
  const numericAmount = Number(amount);
  const hasValidAmount = Number.isFinite(numericAmount) && numericAmount >= 100;
  const serviceFee = hasValidAmount ? getBetServiceFee(numericAmount) : 0;
  const totalChargeAmount = hasValidAmount
    ? Number((numericAmount + serviceFee).toFixed(2))
    : 0;

  const handleCompanyChange = (val: string): void => {
    setSelectedCompany(val);
    setCustomerName('');
    setIsVerified(false);
  };

  const handleCustomerIdChange = (val: string): void => {
    setCustomerId(val);
    setCustomerName('');
    setIsVerified(false);
  };

  const handleVerifyAccount = async (): Promise<void> => {
    if (!cleanCustomerId) {
      Alert.alert(
        'Customer ID Required',
        'Enter a betting customer ID / phone number first.'
      );
      return;
    }

    if (!apiBaseUrl) {
      Alert.alert('Configuration Error', 'Missing API base URL in Context.');
      return;
    }

    setVerifying(true);
    setCustomerName('');
    setIsVerified(false);
    try {
      const res = await fetch(`${apiBaseUrl}/verify_bet_account.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          betting_company: activeCompanyObj.label || activeCompanyObj.code,
          customer_id: cleanCustomerId,
        }),
      });

      const text = await res.text();
      const data = JSON.parse(text);
      console.log(data);

      if (!res.ok || data?.success === false) {
        throw new Error(data?.error || data?.message || 'Bet account verification failed.');
      }

      const resolvedName = resolveVerifiedLabel(
        data?.customer_name ?? data?.data?.name,
        cleanCustomerId
      );
      setCustomerName(resolvedName);
      setIsVerified(true);

      Alert.alert('Account Verified', `${activeCompanyObj.label}: ${resolvedName}`);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to verify betting account.';
      Alert.alert('Verification Failed', message);
    } finally {
      setVerifying(false);
    }
  };

  const validateForm = (): string | null => {
    if (!userId) {
      return 'User session missing. Please sign in again.';
    }
    if (!selectedCompany) {
      return 'Select a betting platform.';
    }
    if (!cleanCustomerId) {
      return 'Enter a valid betting customer ID.';
    }
    if (!isVerified) {
      return 'Verify the betting customer ID before funding.';
    }
    if (!numericAmount || numericAmount < 100 || numericAmount > 500000) {
      return 'Enter an amount between ₦100 and ₦500,000.';
    }
    if (totalChargeAmount > balance) {
      return `Insufficient wallet balance (includes ${formatNaira(serviceFee)} service fee).`;
    }
    return null;
  };

  const handleBetFunding = async (): Promise<void> => {
    const validationError = validateForm();
    if (validationError) {
      Alert.alert('Check Details', validationError);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${apiBaseUrl}/purchase_bet.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: Number(userId),
          betting_company: selectedCompany,
          company_label: activeCompanyObj.label || selectedCompany.toUpperCase(),
          customer_id: cleanCustomerId,
          customer_name: customerName,
          amount: numericAmount,
          service_fee: serviceFee,
        }),
      });

      const text = await response.text();
      const result = JSON.parse(text);

      if (!response.ok || result?.success === false) {
        throw new Error(result?.error || result?.message || 'Bet funding failed.');
      }

      const updatedBalance =
        typeof result?.new_balance === 'number'
          ? result.new_balance
          : typeof result?.balance === 'number'
          ? Number(result.balance)
          : Math.max(0, balance - totalChargeAmount);

      setBalance(updatedBalance);

      const txRecord: BetReceipt = result?.transaction || {
        id: Date.now().toString(),
        reference: String(result?.reference || Date.now()),
        service: `${activeCompanyObj.label} Bet Funding (${cleanCustomerId})`,
        recipient: cleanCustomerId,
        customer_name: customerName,
        funding_amount: numericAmount,
        service_fee: serviceFee,
        amount: totalChargeAmount,
        initial_balance: balance,
        final_balance: updatedBalance,
        status: 'success',
        created_at: new Date().toISOString(),
      };

      setLastReceipt(txRecord);
      setAmount('');

      Alert.alert(
        'Bet Wallet Funded',
        `${formatNaira(numericAmount)} sent to ${activeCompanyObj.label} (${cleanCustomerId})`
      );
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to fund betting wallet right now.';
      Alert.alert('Funding Failed', message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleBackToHome = (): void => {
    router.replace('/(tabs)/home');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <Text style={styles.title}>Betting Wallet Top-Up</Text>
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

          {/* Betting Company */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Betting Company</Text>
            {loadingCompanies ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color="#2563eb" />
                <Text style={styles.helperText}>Loading betting companies...</Text>
              </View>
            ) : (
              <View style={styles.companyGrid}>
                {companies.map((comp) => {
                  const codeStr = String(comp.code);
                  const active = selectedCompany === codeStr;
                  return (
                    <TouchableOpacity
                      key={codeStr}
                      activeOpacity={0.75}
                      onPress={() => handleCompanyChange(codeStr)}
                      style={[
                        styles.companyChip,
                        active && styles.companyChipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.companyChipText,
                          active && styles.companyChipTextActive,
                        ]}
                      >
                        {comp.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>

          {/* Customer ID & Verify */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Customer ID / User ID</Text>
            <View style={styles.verifyRow}>
              <TextInput
                style={[styles.input, styles.verifyInput]}
                placeholder="Enter customer ID (e.g. 08105867169)"
                placeholderTextColor="#94a3b8"
                value={customerId}
                onChangeText={handleCustomerIdChange}
              />
              <TouchableOpacity
                activeOpacity={0.75}
                disabled={verifying}
                onPress={handleVerifyAccount}
                style={[
                  styles.verifyButton,
                  verifying && styles.buttonDisabled,
                ]}
              >
                <Text style={styles.verifyButtonText}>
                  {verifying ? 'Verifying...' : 'Verify ID'}
                </Text>
              </TouchableOpacity>
            </View>

            {isVerified && (
              <View style={styles.verifiedBox}>
                <Text style={styles.verifiedText}>
                  {customerName} • {activeCompanyObj.label}
                </Text>
              </View>
            )}
          </View>

          {/* Amount */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Amount (₦100 - ₦500,000)</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              placeholder="Enter amount in NGN"
              placeholderTextColor="#94a3b8"
              value={amount}
              onChangeText={(val: string) => setAmount(val.replace(/[^0-9.]/g, ''))}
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

          {/* Fee & Total Summary */}
          {hasValidAmount && (
            <View style={styles.summaryBox}>
              <View style={styles.summaryLine}>
                <Text style={styles.summaryLabel}>Bet Funding:</Text>
                <Text style={styles.summaryBold}>{formatNaira(numericAmount)}</Text>
              </View>
              <View style={styles.summaryLine}>
                <Text style={styles.summaryLabel}>Service Fee:</Text>
                <Text style={styles.summaryBold}>{formatNaira(serviceFee)}</Text>
              </View>
              <View style={styles.summaryLine}>
                <Text style={styles.summaryLabel}>Total Charge:</Text>
                <Text style={styles.summaryBold}>{formatNaira(totalChargeAmount)}</Text>
              </View>
            </View>
          )}

          {/* Submit */}
          <TouchableOpacity
            activeOpacity={0.8}
            disabled={submitting || !isVerified}
            onPress={handleBetFunding}
            style={[
              styles.submitButton,
              (submitting || !isVerified) && styles.submitButtonDisabled,
            ]}
          >
            <Text style={styles.submitButtonText}>
              {submitting
                ? 'Funding Bet Account...'
                : `Fund Bet Wallet${hasValidAmount ? ` (${formatNaira(totalChargeAmount)})` : ''}`}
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
                  <Text style={styles.receiptBold}>Account Status</Text>
                  <Text style={styles.receiptValue}>{lastReceipt.customer_name}</Text>
                </View>
              ) : null}
              <View style={styles.receiptLine}>
                <Text style={styles.receiptBold}>Customer ID</Text>
                <Text style={styles.receiptValue}>{lastReceipt.recipient}</Text>
              </View>
              {typeof lastReceipt.funding_amount === 'number' && (
                <View style={styles.receiptLine}>
                  <Text style={styles.receiptBold}>Bet Funding</Text>
                  <Text style={styles.receiptValue}>
                    {formatNaira(lastReceipt.funding_amount)}
                  </Text>
                </View>
              )}
              {typeof lastReceipt.service_fee === 'number' && (
                <View style={styles.receiptLine}>
                  <Text style={styles.receiptBold}>Service Fee</Text>
                  <Text style={styles.receiptValue}>
                    {formatNaira(lastReceipt.service_fee)}
                  </Text>
                </View>
              )}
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8fafc',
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
  fieldGroup: {
    gap: 4,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  helperText: {
    fontSize: 11,
    color: '#64748b',
  },
  companyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  companyChip: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
  },
  companyChipActive: {
    borderColor: '#2563eb',
    backgroundColor: '#2563eb',
  },
  companyChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
  },
  companyChipTextActive: {
    color: '#ffffff',
  },
  verifyRow: {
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
  verifyInput: {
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
  summaryBox: {
    padding: 10,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#f8fafc',
    gap: 2,
  },
  summaryLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#0f172a',
  },
  summaryBold: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  submitButton: {
    width: '100%',
    padding: 10,
    borderRadius: 4,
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