// import React, { useEffect, useState } from 'react';
// import {
//   ActivityIndicator,
//   Image,
//   KeyboardAvoidingView,
//   Modal,
//   Platform,
//   Pressable,
//   ScrollView,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
// } from 'react-native';
// import { Ionicons } from '@expo/vector-icons';
// import { useRouter } from 'expo-router';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import {
//   downloadSlipNative,
//   NinRecordData,
//   StoredNinVerification,
// } from '@/utils/ninSlipGenerator';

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

// const STORAGE_KEY = 'last_nin_verification';

// const resolveProfileRecord = (
//   payload: StoredNinVerification | null
// ): NinRecordData | null => {
//   if (!payload || typeof payload !== 'object') return null;
//   if (payload.profile?.data && typeof payload.profile.data === 'object') {
//     return payload.profile.data;
//   }
//   if (payload.profile && typeof payload.profile === 'object') {
//     return payload.profile as NinRecordData;
//   }
//   return null;
// };

// const buildPhotoUri = (photo?: string): string | null => {
//   if (!photo) return null;
//   const trimmed = String(photo).trim();
//   if (!trimmed) return null;
//   if (trimmed.startsWith('data:image')) return trimmed;
//   return `data:image/jpeg;base64,${trimmed}`;
// };

// export default function VerificationSuccessScreen() {
//   const router = useRouter();

//   const [storedPayload, setStoredPayload] =
//     useState<StoredNinVerification | null>(null);
//   const [loadingStorage, setLoadingStorage] = useState<boolean>(true);
//   const [downloading, setDownloading] = useState<boolean>(false);

//   const [appModal, setAppModal] = useState<AppModalState>({
//     visible: false,
//     title: '',
//     message: '',
//     icon: 'information-circle-outline',
//     iconColor: '#2563eb',
//     buttons: [{ text: 'OK', variant: 'primary' }],
//   });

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

//   useEffect(() => {
//     let active = true;

//     const loadStoredVerification = async () => {
//       try {
//         const savedData = await AsyncStorage.getItem(STORAGE_KEY);
//         if (!savedData) {
//           if (active) {
//             router.replace('/nindirectverification' as any);
//           }
//           return;
//         }

//         const parsed: unknown = JSON.parse(savedData);
//         if (!parsed || typeof parsed !== 'object') {
//           if (active) {
//             router.replace('/nindirectverification' as any);
//           }
//           return;
//         }

//         if (active) {
//           setStoredPayload(parsed as StoredNinVerification);
//         }
//       } catch {
//         if (active) {
//           router.replace('/nindirectverification' as any);
//         }
//       } finally {
//         if (active) {
//           setLoadingStorage(false);
//         }
//       }
//     };

//     void loadStoredVerification();

//     return () => {
//       active = false;
//     };
//   }, [router]);

//   const record = resolveProfileRecord(storedPayload);
//   const slipLabel = String(storedPayload?.slip ?? 'nin_regular').toUpperCase();
//   const photoUri = buildPhotoUri(record?.photo);
//   const fullName = [
//     record?.firstname,
//     record?.middlename,
//     record?.surname,
//   ]
//     .map((part) => String(part ?? '').trim())
//     .filter(Boolean)
//     .join(' ');

//   const streetAddress =
//     record?.residence_address || record?.residence_AdressLine1 || '';
//   const locationParts = [
//     streetAddress,
//     record?.residence_town,
//     record?.residence_state,
//   ]
//     .map((part) => String(part ?? '').trim())
//     .filter(Boolean)
//     .join(', ');

//   const handleDownload = async () => {
//     if (!storedPayload || !record || downloading) return;
//     setDownloading(true);
//     try {
//       await downloadSlipNative(storedPayload.slip, storedPayload);
//     } catch (err: unknown) {
//       const message =
//         err instanceof Error
//           ? err.message
//           : 'Unable to generate or share the NIN slip PDF.';
//       showModal(
//         'Slip Generation Failed',
//         message,
//         [{ text: 'OK', variant: 'primary' }],
//         'close-circle-outline',
//         '#dc2626'
//       );
//     } finally {
//       setDownloading(false);
//     }
//   };

//   const handleBack = () => {
//     if (router.canGoBack()) {
//       router.back();
//     } else {
//       router.replace('/nindirectverification' as any);
//     }
//   };

//   const handleBackToHome = () => {
//     router.replace('/(tabs)/home');
//   };

//   if (loadingStorage || !storedPayload || !record) {
//     return (
//       <View style={styles.loadingScreen}>
//         <ActivityIndicator size="large" color="#2563eb" />
//         <Text style={styles.loadingLabel}>Loading verification result...</Text>
//       </View>
//     );
//   }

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
//           showsVerticalScrollIndicator={false}
//         >
//           <View style={styles.headerCard}>
//             <View style={styles.headerTopRow}>
//               <TouchableOpacity
//                 activeOpacity={0.8}
//                 onPress={handleBack}
//                 style={styles.backIconBtn}
//               >
//                 <Ionicons name="arrow-back" size={18} color="#0f172a" />
//                 <Text style={styles.backIconText}>Back</Text>
//               </TouchableOpacity>

//               <View style={styles.titleCluster}>
//                 <Ionicons name="card-outline" size={18} color="#2563eb" />
//                 <Text style={styles.headerTitle}>Verification Result</Text>
//               </View>
//             </View>

//             <TouchableOpacity
//               activeOpacity={0.85}
//               disabled={downloading}
//               onPress={() => {
//                 void handleDownload();
//               }}
//               style={[
//                 styles.downloadBtn,
//                 downloading && styles.downloadBtnDisabled,
//               ]}
//             >
//               {downloading ? (
//                 <View style={styles.btnInnerRow}>
//                   <ActivityIndicator size="small" color="#ffffff" />
//                   <Text style={styles.downloadBtnText}>Preparing PDF...</Text>
//                 </View>
//               ) : (
//                 <View style={styles.btnInnerRow}>
//                   <Ionicons name="print-outline" size={18} color="#ffffff" />
//                   <Text style={styles.downloadBtnText}>
//                     {`Download ${slipLabel} PDF`}
//                   </Text>
//                 </View>
//               )}
//             </TouchableOpacity>
//           </View>

//           <View style={styles.resultCard}>
//             <View style={styles.photoSection}>
//               {photoUri ? (
//                 <Image
//                   source={{ uri: photoUri }}
//                   style={styles.portraitImage}
//                   resizeMode="cover"
//                 />
//               ) : (
//                 <View style={styles.photoFallback}>
//                   <Ionicons name="person-outline" size={36} color="#94a3b8" />
//                   <Text style={styles.photoFallbackText}>No Photo</Text>
//                 </View>
//               )}
//             </View>

//             <View style={styles.detailsList}>
//               <View style={styles.detailItem}>
//                 <Text style={styles.detailLabel}>Full Name</Text>
//                 <Text style={styles.detailValue}>{fullName || '—'}</Text>
//               </View>

//               <View style={styles.detailItem}>
//                 <Text style={styles.detailLabel}>NIN</Text>
//                 <Text style={styles.detailValue}>{record?.nin || '—'}</Text>
//               </View>

//               <View style={styles.detailItem}>
//                 <Text style={styles.detailLabel}>Gender</Text>
//                 <Text style={styles.detailValue}>{record?.gender || '—'}</Text>
//               </View>

//               <View style={styles.detailItem}>
//                 <Text style={styles.detailLabel}>Date of Birth</Text>
//                 <Text style={styles.detailValue}>{record?.birthdate || '—'}</Text>
//               </View>

//               <View style={styles.detailItem}>
//                 <Text style={styles.detailLabel}>Phone</Text>
//                 <Text style={styles.detailValue}>{record?.telephoneno || '—'}</Text>
//               </View>

//               {locationParts ? (
//                 <View style={styles.detailItem}>
//                   <Text style={styles.detailLabel}>Address</Text>
//                   <Text style={styles.detailValue}>{locationParts}</Text>
//                 </View>
//               ) : null}
//             </View>

//             <Pressable onPress={handleBackToHome} style={styles.dashboardButton}>
//               <Ionicons name="arrow-back" size={22} color="#0B1B48" />
//               <Text style={styles.dashboardButtonText}>Back to Dashboard</Text>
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
//     paddingBottom: 48,
//     gap: 12,
//     maxWidth: 820,
//     width: '100%',
//     alignSelf: 'center',
//   },
//   loadingScreen: {
//     flex: 1,
//     backgroundColor: '#f8fafc',
//     alignItems: 'center',
//     justifyContent: 'center',
//     gap: 12,
//     padding: 20,
//   },
//   loadingLabel: {
//     fontSize: 13,
//     fontWeight: '600',
//     color: '#475569',
//   },
//   headerCard: {
//     backgroundColor: '#ffffff',
//     borderWidth: 1,
//     borderColor: '#e2e8f0',
//     borderRadius: 12,
//     padding: 12,
//     gap: 10,
//   },
//   headerTopRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     gap: 10,
//   },
//   backIconBtn: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 6,
//     backgroundColor: '#f1f5f9',
//     paddingVertical: 8,
//     paddingHorizontal: 12,
//     borderRadius: 8,
//   },
//   backIconText: {
//     fontSize: 13,
//     fontWeight: '700',
//     color: '#0f172a',
//   },
//   titleCluster: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 6,
//   },
//   headerTitle: {
//     fontSize: 16,
//     fontWeight: '800',
//     color: '#0f172a',
//   },
//   downloadBtn: {
//     width: '100%',
//     backgroundColor: '#059669',
//     paddingVertical: 12,
//     paddingHorizontal: 14,
//     borderRadius: 8,
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   downloadBtnDisabled: {
//     backgroundColor: '#94a3b8',
//   },
//   btnInnerRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 8,
//   },
//   downloadBtnText: {
//     color: '#ffffff',
//     fontSize: 13,
//     fontWeight: '700',
//   },
//   resultCard: {
//     backgroundColor: '#ffffff',
//     borderWidth: 1,
//     borderColor: '#e2e8f0',
//     borderTopWidth: 6,
//     borderTopColor: '#2563eb',
//     borderRadius: 12,
//     padding: 14,
//     gap: 14,
//   },
//   photoSection: {
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   portraitImage: {
//     width: 150,
//     height: 170,
//     borderRadius: 10,
//     borderWidth: 2,
//     borderColor: '#e2e8f0',
//     backgroundColor: '#f1f5f9',
//   },
//   photoFallback: {
//     width: 150,
//     height: 170,
//     borderRadius: 10,
//     borderWidth: 1,
//     borderColor: '#cbd5e1',
//     backgroundColor: '#f8fafc',
//     alignItems: 'center',
//     justifyContent: 'center',
//     gap: 6,
//   },
//   photoFallbackText: {
//     fontSize: 12,
//     fontWeight: '600',
//     color: '#64748b',
//   },
//   detailsList: {
//     gap: 10,
//   },
//   detailItem: {
//     backgroundColor: '#f8fafc',
//     borderWidth: 1,
//     borderColor: '#e2e8f0',
//     borderRadius: 8,
//     padding: 10,
//     gap: 3,
//   },
//   detailLabel: {
//     fontSize: 10,
//     fontWeight: '800',
//     color: '#64748b',
//     textTransform: 'uppercase',
//     letterSpacing: 0.4,
//   },
//   detailValue: {
//     fontSize: 13,
//     fontWeight: '700',
//     color: '#0f172a',
//   },
//   dashboardButton: {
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
//   dashboardButtonText: {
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






// import React, { useEffect, useMemo, useState } from 'react';
// import {
//   ActivityIndicator,
//   Image,
//   KeyboardAvoidingView,
//   Modal,
//   Platform,
//   Pressable,
//   ScrollView,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
// } from 'react-native';
// import { Ionicons } from '@expo/vector-icons';
// import { useRouter } from 'expo-router';
// import { useApp } from '../context/AppContext';
// import {
//   downloadSlipNative,
//   NinRecordData,
//   StoredNinVerification,
// } from '@/utils/ninSlipGenerator';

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

// const resolveProfileRecord = (
//   payload: StoredNinVerification | null
// ): NinRecordData | null => {
//   if (!payload || typeof payload !== 'object') return null;
//   if (payload.profile?.data && typeof payload.profile.data === 'object') {
//     return payload.profile.data;
//   }
//   if (payload.profile && typeof payload.profile === 'object') {
//     return payload.profile as NinRecordData;
//   }
//   return null;
// };

// const buildPhotoUri = (photo?: string): string | null => {
//   if (!photo) return null;
//   const trimmed = String(photo).trim();
//   if (!trimmed) return null;
//   if (trimmed.startsWith('data:image')) return trimmed;
//   return `data:image/jpeg;base64,${trimmed}`;
// };

// export default function VerificationSuccessScreen() {
//   const router = useRouter();
//   const { latestTransaction } = useApp();

//   const [downloading, setDownloading] = useState<boolean>(false);

//   const [appModal, setAppModal] = useState<AppModalState>({
//     visible: false,
//     title: '',
//     message: '',
//     icon: 'information-circle-outline',
//     iconColor: '#2563eb',
//     buttons: [{ text: 'OK', variant: 'primary' }],
//   });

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

//   const parsedPayload = useMemo<StoredNinVerification | null>(() => {
//     if (!latestTransaction) return null;

//     const rawResponse = latestTransaction.response;
//     let parsedObj: any = null;

//     if (typeof rawResponse === 'string') {
//       try {
//         parsedObj = JSON.parse(rawResponse);
//       } catch {
//         parsedObj = null;
//       }
//     } else if (rawResponse && typeof rawResponse === 'object') {
//       parsedObj = rawResponse;
//     }

//     const baseObj =
//       parsedObj && typeof parsedObj === 'object' ? parsedObj : {};

//     return {
//       ...baseObj,
//       slip:
//         baseObj.slip ||
//         latestTransaction.slip ||
//         latestTransaction.service ||
//         'nin_regular',
//       profile:
//         baseObj.profile ||
//         baseObj.data ||
//         (Object.keys(baseObj).length > 0 ? baseObj : null),
//     } as StoredNinVerification;
//   }, [latestTransaction]);

//   useEffect(() => {
//     if (!latestTransaction) {
//       router.replace('/nindirectverification' as any);
//     }
//   }, [latestTransaction, router]);

//   const record = resolveProfileRecord(parsedPayload);
//   const slipLabel = String(
//     parsedPayload?.slip ?? latestTransaction?.slip).toUpperCase();
//   const photoUri = buildPhotoUri(record?.photo);
//   const fullName = [
//     record?.firstname,
//     record?.middlename,
//     record?.surname,
//   ]
//     .map((part) => String(part ?? '').trim())
//     .filter(Boolean)
//     .join(' ');

//   const streetAddress =
//     record?.residence_address || record?.residence_AdressLine1 || '';
//   const locationParts = [
//     streetAddress,
//     record?.residence_town,
//     record?.residence_state,
//   ]
//     .map((part) => String(part ?? '').trim())
//     .filter(Boolean)
//     .join(', ');

//   const handleDownload = async () => {
//     if (!parsedPayload || !record || downloading) return;
//     setDownloading(true);
//     try {
//       await downloadSlipNative(parsedPayload.slip, parsedPayload);
//     } catch (err: unknown) {
//       const message =
//         err instanceof Error
//           ? err.message
//           : 'Unable to generate or share the NIN slip PDF.';
//       showModal(
//         'Slip Generation Failed',
//         message,
//         [{ text: 'OK', variant: 'primary' }],
//         'close-circle-outline',
//         '#dc2626'
//       );
//     } finally {
//       setDownloading(false);
//     }
//   };

//   const handleBack = () => {
//     if (router.canGoBack()) {
//       router.back();
//     } else {
//       router.replace('/nindirectverification' as any);
//     }
//   };

//   const handleBackToHome = () => {
//     router.replace('/(tabs)/home');
//   };

//   if (!latestTransaction || !parsedPayload || !record) {
//     return (
//       <View style={styles.loadingScreen}>
//         <ActivityIndicator size="large" color="#2563eb" />
//         <Text style={styles.loadingLabel}>Loading verification result...</Text>
//       </View>
//     );
//   }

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
//           showsVerticalScrollIndicator={false}
//         >
//           <View style={styles.headerCard}>
//             <View style={styles.headerTopRow}>
//               <TouchableOpacity
//                 activeOpacity={0.8}
//                 onPress={handleBack}
//                 style={styles.backIconBtn}
//               >
//                 <Ionicons name="arrow-back" size={18} color="#0f172a" />
//                 <Text style={styles.backIconText}>Back</Text>
//               </TouchableOpacity>

//               <View style={styles.titleCluster}>
//                 <Ionicons name="card-outline" size={18} color="#2563eb" />
//                 <Text style={styles.headerTitle}>Verification Result</Text>
//               </View>
//             </View>

//             <TouchableOpacity
//               activeOpacity={0.85}
//               disabled={downloading}
//               onPress={() => {
//                 void handleDownload();
//               }}
//               style={[
//                 styles.downloadBtn,
//                 downloading && styles.downloadBtnDisabled,
//               ]}
//             >
//               {downloading ? (
//                 <View style={styles.btnInnerRow}>
//                   <ActivityIndicator size="small" color="#ffffff" />
//                   <Text style={styles.downloadBtnText}>Preparing PDF...</Text>
//                 </View>
//               ) : (
//                 <View style={styles.btnInnerRow}>
//                   <Ionicons name="print-outline" size={18} color="#ffffff" />
//                   <Text style={styles.downloadBtnText}>
//                     {`Download ${slipLabel} PDF`}
//                   </Text>
//                 </View>
//               )}
//             </TouchableOpacity>
//           </View>

//           <View style={styles.resultCard}>
//             <View style={styles.photoSection}>
//               {photoUri ? (
//                 <Image
//                   source={{ uri: photoUri }}
//                   style={styles.portraitImage}
//                   resizeMode="cover"
//                 />
//               ) : (
//                 <View style={styles.photoFallback}>
//                   <Ionicons name="person-outline" size={36} color="#94a3b8" />
//                   <Text style={styles.photoFallbackText}>No Photo</Text>
//                 </View>
//               )}
//             </View>

//             <View style={styles.detailsList}>
//               <View style={styles.detailItem}>
//                 <Text style={styles.detailLabel}>Full Name</Text>
//                 <Text style={styles.detailValue}>{fullName || '—'}</Text>
//               </View>

//               <View style={styles.detailItem}>
//                 <Text style={styles.detailLabel}>NIN</Text>
//                 <Text style={styles.detailValue}>{record?.nin || '—'}</Text>
//               </View>

//               <View style={styles.detailItem}>
//                 <Text style={styles.detailLabel}>Gender</Text>
//                 <Text style={styles.detailValue}>{record?.gender || '—'}</Text>
//               </View>

//               <View style={styles.detailItem}>
//                 <Text style={styles.detailLabel}>Date of Birth</Text>
//                 <Text style={styles.detailValue}>{record?.birthdate || '—'}</Text>
//               </View>

//               <View style={styles.detailItem}>
//                 <Text style={styles.detailLabel}>Phone</Text>
//                 <Text style={styles.detailValue}>{record?.telephoneno || '—'}</Text>
//               </View>

//               {locationParts ? (
//                 <View style={styles.detailItem}>
//                   <Text style={styles.detailLabel}>Address</Text>
//                   <Text style={styles.detailValue}>{locationParts}</Text>
//                 </View>
//               ) : null}
//             </View>

//             <Pressable onPress={handleBackToHome} style={styles.dashboardButton}>
//               <Ionicons name="arrow-back" size={22} color="#0B1B48" />
//               <Text style={styles.dashboardButtonText}>Back to Dashboard</Text>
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
//     paddingBottom: 48,
//     gap: 12,
//     maxWidth: 820,
//     width: '100%',
//     alignSelf: 'center',
//   },
//   loadingScreen: {
//     flex: 1,
//     backgroundColor: '#f8fafc',
//     alignItems: 'center',
//     justifyContent: 'center',
//     gap: 12,
//     padding: 20,
//   },
//   loadingLabel: {
//     fontSize: 13,
//     fontWeight: '600',
//     color: '#475569',
//   },
//   headerCard: {
//     backgroundColor: '#ffffff',
//     borderWidth: 1,
//     borderColor: '#e2e8f0',
//     borderRadius: 12,
//     padding: 12,
//     gap: 10,
//   },
//   headerTopRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     gap: 10,
//   },
//   backIconBtn: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 6,
//     backgroundColor: '#f1f5f9',
//     paddingVertical: 8,
//     paddingHorizontal: 12,
//     borderRadius: 8,
//   },
//   backIconText: {
//     fontSize: 13,
//     fontWeight: '700',
//     color: '#0f172a',
//   },
//   titleCluster: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 6,
//   },
//   headerTitle: {
//     fontSize: 16,
//     fontWeight: '800',
//     color: '#0f172a',
//   },
//   downloadBtn: {
//     width: '100%',
//     backgroundColor: '#059669',
//     paddingVertical: 12,
//     paddingHorizontal: 14,
//     borderRadius: 8,
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   downloadBtnDisabled: {
//     backgroundColor: '#94a3b8',
//   },
//   btnInnerRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 8,
//   },
//   downloadBtnText: {
//     color: '#ffffff',
//     fontSize: 13,
//     fontWeight: '700',
//   },
//   resultCard: {
//     backgroundColor: '#ffffff',
//     borderWidth: 1,
//     borderColor: '#e2e8f0',
//     borderTopWidth: 6,
//     borderTopColor: '#2563eb',
//     borderRadius: 12,
//     padding: 14,
//     gap: 14,
//   },
//   photoSection: {
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   portraitImage: {
//     width: 150,
//     height: 170,
//     borderRadius: 10,
//     borderWidth: 2,
//     borderColor: '#e2e8f0',
//     backgroundColor: '#f1f5f9',
//   },
//   photoFallback: {
//     width: 150,
//     height: 170,
//     borderRadius: 10,
//     borderWidth: 1,
//     borderColor: '#cbd5e1',
//     backgroundColor: '#f8fafc',
//     alignItems: 'center',
//     justifyContent: 'center',
//     gap: 6,
//   },
//   photoFallbackText: {
//     fontSize: 12,
//     fontWeight: '600',
//     color: '#64748b',
//   },
//   detailsList: {
//     gap: 10,
//   },
//   detailItem: {
//     backgroundColor: '#f8fafc',
//     borderWidth: 1,
//     borderColor: '#e2e8f0',
//     borderRadius: 8,
//     padding: 10,
//     gap: 3,
//   },
//   detailLabel: {
//     fontSize: 10,
//     fontWeight: '800',
//     color: '#64748b',
//     textTransform: 'uppercase',
//     letterSpacing: 0.4,
//   },
//   detailValue: {
//     fontSize: 13,
//     fontWeight: '700',
//     color: '#0f172a',
//   },
//   dashboardButton: {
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
//   dashboardButtonText: {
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






import React, { useEffect, useMemo, useState } from 'react';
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
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useApp } from '../context/AppContext';
import {
  downloadSlipNative,
  NinRecordData,
  StoredNinVerification,
} from '@/utils/ninSlipGenerator';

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

const resolveProfileRecord = (
  payload: StoredNinVerification | null
): NinRecordData | null => {
  if (!payload || typeof payload !== 'object') return null;
  const prof: any = payload.profile;
  if (!prof || typeof prof !== 'object') return null;

  if (prof.data?.data && typeof prof.data.data === 'object') {
    return prof.data.data as NinRecordData;
  }
  if (prof.data && typeof prof.data === 'object') {
    return prof.data as NinRecordData;
  }
  return prof as NinRecordData;
};

const buildPhotoUri = (photo: unknown): string | null => {
  if (!photo) return null;

  let raw = '';
  if (typeof photo === 'string') {
    raw = photo;
  } else if (typeof photo === 'object') {
    const obj = photo as Record<string, unknown>;
    raw = String(obj.uri ?? obj.url ?? obj.base64 ?? '');
  }

  const cleaned = raw.replace(/\s+/g, '').trim();
  if (!cleaned) return null;

  if (
    cleaned.startsWith('data:image') ||
    cleaned.startsWith('http://') ||
    cleaned.startsWith('https://') ||
    cleaned.startsWith('file://')
  ) {
    return raw.trim();
  }

  return `data:image/jpeg;base64,${cleaned}`;
};

export default function VerificationSuccessScreen() {
  const router = useRouter();
  const { latestTransaction } = useApp();

  const [downloading, setDownloading] = useState<boolean>(false);
  const [photoLoadError, setPhotoLoadError] = useState<boolean>(false);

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

  const parsedPayload = useMemo<StoredNinVerification | null>(() => {
    if (!latestTransaction) return null;

    const rawResponse = latestTransaction.response;
    let parsedObj: any = null;

    if (typeof rawResponse === 'string') {
      try {
        parsedObj = JSON.parse(rawResponse);
      } catch {
        parsedObj = null;
      }
    } else if (rawResponse && typeof rawResponse === 'object') {
      parsedObj = rawResponse;
    }

    const baseObj =
      parsedObj && typeof parsedObj === 'object' ? parsedObj : {};

    return {
      ...baseObj,
      slip:
        baseObj.slip ||
        latestTransaction.slip ||
        latestTransaction.service ||
        'nin_regular',
      profile:
        baseObj.profile ||
        baseObj.data ||
        (Object.keys(baseObj).length > 0 ? baseObj : null),
    } as StoredNinVerification;
  }, [latestTransaction]);

  useEffect(() => {
    if (!latestTransaction) {
      router.replace('/nindirectverification' as any);
    }
  }, [latestTransaction, router]);

  useEffect(() => {
    setPhotoLoadError(false);
  }, [latestTransaction]);

  const record = resolveProfileRecord(parsedPayload);
  const slipLabel = String(
    parsedPayload?.slip ?? latestTransaction?.slip ?? 'nin_regular'
  ).toUpperCase();
  const photoUri = photoLoadError ? null : buildPhotoUri(record?.photo);
  const fullName = [
    record?.firstname,
    record?.middlename,
    record?.surname,
  ]
    .map((part) => String(part ?? '').trim())
    .filter(Boolean)
    .join(' ');

  const streetAddress =
    record?.residence_address || record?.residence_AdressLine1 || '';
  const locationParts = [
    streetAddress,
    record?.residence_town,
    record?.residence_state,
  ]
    .map((part) => String(part ?? '').trim())
    .filter(Boolean)
    .join(', ');

//   const handleDownload = async () => {
//     if (!parsedPayload || !record || downloading) return;
//     setDownloading(true);
//     try {
//       await downloadSlipNative(parsedPayload.slip, parsedPayload);
//     } catch (err: unknown) {
//       const message =
//         err instanceof Error
//           ? err.message
//           : 'Unable to generate or share the NIN slip PDF.';
//       showModal(
//         'Slip Generation Failed',
//         message,
//         [{ text: 'OK', variant: 'primary' }],
//         'close-circle-outline',
//         '#dc2626'
//       );
//     } finally {
//       setDownloading(false);
//     }
//   };


// const handleDownload = async () => {
//   if (!parsedPayload || !record || downloading) return;
//   setDownloading(true);
//   try {
//     const activeSlip = String(
//       parsedPayload.slip ?? latestTransaction?.slip ?? 'nin_regular'
//     );
//     await downloadSlipNative(activeSlip, {
//       ...parsedPayload,
//       slip: activeSlip,
//       profile: record,
//     });
//   } catch (err: unknown) {
//     const message =
//       err instanceof Error
//         ? err.message
//         : 'Unable to generate or share the NIN slip PDF.';
//     showModal(
//       'Slip Generation Failed',
//       message,
//       [{ text: 'OK', variant: 'primary' }],
//       'close-circle-outline',
//       '#dc2626'
//     );
//   } finally {
//     setDownloading(false);
//   }
// };


const handleDownload = async () => {
  if (!parsedPayload || !record || downloading) return;
  setDownloading(true);
  try {
    const activeSlip = String(
      parsedPayload.slip ?? latestTransaction?.slip ?? 'nin_regular'
    );

    const message = await downloadSlipNative(activeSlip, {
      ...parsedPayload,
      slip: activeSlip,
      profile: record,
    });

    if (message) {
      showModal(
        'Download Complete',
        message,
        [{ text: 'OK', variant: 'primary' }],
        'checkmark-circle-outline',
        '#059669'
      );
    }
  } catch (err: unknown) {
    const message =
      err instanceof Error
        ? err.message
        : 'Unable to generate or share the NIN slip PDF.';
    showModal(
      'Slip Generation Failed',
      message,
      [{ text: 'OK', variant: 'primary' }],
      'close-circle-outline',
      '#dc2626'
    );
  } finally {
    setDownloading(false);
  }
};

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/nindirectverification' as any);
    }
  };

  const handleBackToHome = () => {
    router.replace('/(tabs)/home');
  };

  if (!latestTransaction || !parsedPayload || !record) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingLabel}>Loading verification result...</Text>
      </View>
    );
  }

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
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerCard}>
            <View style={styles.headerTopRow}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleBack}
                style={styles.backIconBtn}
              >
                <Ionicons name="arrow-back" size={18} color="#0f172a" />
                <Text style={styles.backIconText}>Back</Text>
              </TouchableOpacity>

              <View style={styles.titleCluster}>
                <Ionicons name="card-outline" size={18} color="#2563eb" />
                <Text style={styles.headerTitle}>Verification Result</Text>
              </View>
            </View>

            <TouchableOpacity
              activeOpacity={0.85}
              disabled={downloading}
              onPress={() => {
                void handleDownload();
              }}
              style={[
                styles.downloadBtn,
                downloading && styles.downloadBtnDisabled,
              ]}
            >
              {downloading ? (
                <View style={styles.btnInnerRow}>
                  <ActivityIndicator size="small" color="#ffffff" />
                  <Text style={styles.downloadBtnText}>Preparing PDF...</Text>
                </View>
              ) : (
                <View style={styles.btnInnerRow}>
                  <Ionicons name="print-outline" size={18} color="#ffffff" />
                  <Text style={styles.downloadBtnText}>
                    {`Download ${slipLabel} PDF`}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.resultCard}>
            <View style={styles.photoSection}>
              {photoUri ? (
                <Image
                  source={{ uri: photoUri }}
                  style={styles.portraitImage}
                  resizeMode="cover"
                  onError={() => setPhotoLoadError(true)}
                />
              ) : (
                <View style={styles.photoFallback}>
                  <Ionicons name="person-outline" size={36} color="#94a3b8" />
                  <Text style={styles.photoFallbackText}>No Photo</Text>
                </View>
              )}
            </View>

            <View style={styles.detailsList}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Full Name</Text>
                <Text style={styles.detailValue}>{fullName || '-'}</Text>
              </View>

              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>NIN</Text>
                <Text style={styles.detailValue}>{record?.nin || '-'}</Text>
              </View>

              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Gender</Text>
                <Text style={styles.detailValue}>{record?.gender || '-'}</Text>
              </View>

              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Date of Birth</Text>
                <Text style={styles.detailValue}>{record?.birthdate || '-'}</Text>
              </View>

              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Phone</Text>
                <Text style={styles.detailValue}>{record?.telephoneno || '-'}</Text>
              </View>

              {locationParts ? (
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>Address</Text>
                  <Text style={styles.detailValue}>{locationParts}</Text>
                </View>
              ) : null}
            </View>

            <Pressable onPress={handleBackToHome} style={styles.dashboardButton}>
              <Ionicons name="arrow-back" size={22} color="#0B1B48" />
              <Text style={styles.dashboardButtonText}>Back to Dashboard</Text>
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
    padding: 12,
    paddingTop: 40,
    paddingBottom: 48,
    gap: 12,
    maxWidth: 820,
    width: '100%',
    alignSelf: 'center',
  },
  loadingScreen: {
    flex: 1,
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 20,
  },
  loadingLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  headerCard: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    padding: 12,
    gap: 10,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  backIconBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#f1f5f9',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  backIconText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0f172a',
  },
  titleCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
  },
  downloadBtn: {
    width: '100%',
    backgroundColor: '#059669',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  downloadBtnDisabled: {
    backgroundColor: '#94a3b8',
  },
  btnInnerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  downloadBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  resultCard: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderTopWidth: 6,
    borderTopColor: '#2563eb',
    borderRadius: 12,
    padding: 14,
    gap: 14,
  },
  photoSection: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  portraitImage: {
    width: 150,
    height: 170,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#e2e8f0',
    backgroundColor: '#f1f5f9',
  },
  photoFallback: {
    width: 150,
    height: 170,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  photoFallbackText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
  },
  detailsList: {
    gap: 10,
  },
  detailItem: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    padding: 10,
    gap: 3,
  },
  detailLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0f172a',
  },
  dashboardButton: {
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
  dashboardButtonText: {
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