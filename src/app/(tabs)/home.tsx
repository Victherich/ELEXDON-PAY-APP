// import React from 'react';
// import { 
//   StyleSheet, 
//   Text, 
//   View, 
//   ScrollView, 
//   TouchableOpacity, 
//   SafeAreaView 
// } from 'react-native';
// import { useRouter } from 'expo-router';
// import { LinearGradient } from 'expo-linear-gradient';

// export default function HomeScreen() {
//   const router = useRouter();

//   // List of platform utility & identity services
//   const services = [
//     { title: "Print NIN", badge: "ID" },
//     { title: "NIN Verify", badge: "Check" },
//     { title: "CAC Register", badge: "Biz" },
//     { title: "CAC Returns", badge: "Legal" },
//     { title: "SCUML", badge: "Cert" },
//     { title: "BVN Slip", badge: "Bank" },
//     { title: "TIN Service", badge: "Tax" },
//     { title: "Airtime", badge: "Tel" },
//     { title: "Mobile Data", badge: "Data" },
//     { title: "Electricity", badge: "Power" },
//     { title: "Cable TV", badge: "TV" },
//     { title: "JAMB/WAEC", badge: "Exam" },
//   ];

//   return (
//     <SafeAreaView style={styles.safeArea}>
//       <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        
//         {/* TOP HEADER: Greeting & Profile Avatar */}
//         <View style={styles.headerRow}>
//           <View>
//             <Text style={styles.welcomeText}>Welcome back,</Text>
//             <Text style={styles.userNameText}>Ebubechukwu 👋</Text>
//           </View>
//           <View style={styles.avatarBadge}>
//             <Text style={styles.avatarText}>EV</Text>
//           </View>
//         </View>

//         {/* WALLET BALANCE CARD (50% Blue to 50% Purple Gradient) */}
//         <LinearGradient
//           colors={['#2563eb', '#7c3aed']}
//           start={{ x: 0, y: 0 }}
//           end={{ x: 1, y: 1 }}
//           style={styles.walletCard}
//         >
//           <View>
//             <Text style={styles.walletLabel}>Available Balance</Text>
//             <Text style={styles.walletBalance}>₦24,550.00</Text>
//           </View>
//           <TouchableOpacity style={styles.fundButton}>
//             <Text style={styles.fundButtonText}>+ Fund</Text>
//           </TouchableOpacity>
//         </LinearGradient>

//         {/* QUICK STATS / NOTIFICATION BANNER */}
//         <View style={styles.noticeBox}>
//           <Text style={styles.noticeText}>⚡ Instant delivery active for all networks & verification services.</Text>
//         </View>

//         {/* SERVICES SECTION */}
//         <View style={styles.sectionHeaderRow}>
//           <Text style={styles.sectionTitle}>Digital & Utility Services</Text>
//           <Text style={styles.sectionSubLink}>See All</Text>
//         </View>

//         {/* 3-Column Grid */}
//         <View style={styles.servicesGrid}>
//           {services.map((item, index) => (
//             <TouchableOpacity 
//               key={index} 
//               style={styles.serviceCard}
//               activeOpacity={0.7}
//               onPress={() => {
//                 // Route to service action here
//               }}
//             >
//               <View style={styles.serviceBadgeWrap}>
//                 <Text style={styles.serviceBadgeText}>{item.badge}</Text>
//               </View>
//               <Text style={styles.serviceTitle} numberOfLines={1}>{item.title}</Text>
//             </TouchableOpacity>
//           ))}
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
//   container: {
//     padding: 10,
//     paddingBottom: 40,
//     gap: 18,
//   },
//   headerRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginTop: 10,
//   },
//   welcomeText: {
//     fontSize: 14,
//     color: '#64748b',
//     fontWeight: '500',
//   },
//   userNameText: {
//     fontSize: 22,
//     fontWeight: '900',
//     color: '#0f172a',
//     letterSpacing: -0.3,
//   },
//   avatarBadge: {
//     width: 44,
//     height: 44,
//     borderRadius: 22,
//     backgroundColor: '#e0e7ff',
//     alignItems: 'center',
//     justifyContent: 'center',
//     borderWidth: 1.5,
//     borderColor: '#c7d2fe',
//   },
//   avatarText: {
//     color: '#2563eb',
//     fontWeight: 'bold',
//     fontSize: 15,
//   },
//   walletCard: {
//     padding: 20,
//     borderRadius: 16,
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     shadowColor: '#7c3aed',
//     shadowOffset: { width: 0, height: 6 },
//     shadowOpacity: 0.3,
//     shadowRadius: 10,
//     elevation: 6,
//   },
//   walletLabel: {
//     color: '#e0e7ff',
//     fontSize: 13,
//     fontWeight: '600',
//     marginBottom: 4,
//     textTransform: 'uppercase',
//     letterSpacing: 0.5,
//   },
//   walletBalance: {
//     color: '#ffffff',
//     fontSize: 26,
//     fontWeight: '900',
//   },
//   fundButton: {
//     backgroundColor: 'rgba(255, 255, 255, 0.2)',
//     paddingHorizontal: 14,
//     paddingVertical: 10,
//     borderRadius: 10,
//     borderWidth: 1,
//     borderColor: 'rgba(255, 255, 255, 0.4)',
//   },
//   fundButtonText: {
//     color: '#ffffff',
//     fontWeight: 'bold',
//     fontSize: 13,
//   },
//   noticeBox: {
//     backgroundColor: '#eff6ff',
//     borderWidth: 1,
//     borderColor: '#bfdbfe',
//     padding: 12,
//     borderRadius: 10,
//   },
//   noticeText: {
//     color: '#1e40af',
//     fontSize: 12,
//     fontWeight: '600',
//     lineHeight: 18,
//   },
//   sectionHeaderRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginTop: 4,
//   },
//   sectionTitle: {
//     fontSize: 18,
//     fontWeight: '800',
//     color: '#0f172a',
//     letterSpacing: -0.3,
//   },
//   sectionSubLink: {
//     fontSize: 13,
//     fontWeight: '700',
//     color: '#2563eb',
//   },
//   servicesGrid: {
//     flexDirection: 'row',
//     alignItems:'center',
//     justifyContent:"center",
//     flexWrap: 'wrap',
//     gap: 3, // tighter gap to nicely fit 3 items per row
//   },
//   serviceCard: {
//     width: '31.5%', // exactly fits 3 items in a row with spacing accounted for
//     backgroundColor: '#ffffff',
//     paddingVertical: 5,
//     paddingHorizontal: 5,
//     borderRadius: 12,
//     borderWidth: 1.5,
//     borderColor: '#e2e8f0',
//     alignItems: 'center',
//     gap: 10,
//     shadowColor: '#0f172a',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.03,
//     shadowRadius: 4,
//     elevation: 2,
//   },
//   serviceBadgeWrap: {
//     backgroundColor: '#f1f5f9',
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     borderRadius: 8,
//   },
//   serviceBadgeText: {
//     fontSize: 12,
//     fontWeight: '800',
//     color: '#7c3aed',
//   },
//   serviceTitle: {
//     fontSize: 13,
//     fontWeight: '700',
//     color: '#0f172a',
//     textAlign: 'center',
//   },
// });





// import React, { useEffect, useState } from 'react';
// import { 
//   StyleSheet, 
//   Text, 
//   View, 
//   ScrollView, 
//   TouchableOpacity, 
//   SafeAreaView 
// } from 'react-native';
// import { useRouter } from 'expo-router';
// import { LinearGradient } from 'expo-linear-gradient';
// import { Ionicons } from '@expo/vector-icons';
// import { useApp } from '../../context/AppContext';

// export default function HomeScreen() {
//   const router = useRouter();
// const {userInfo, user, api_url} = useApp(); // Access userInfo from context
// console.log('User Info:', userInfo); // Log userInfo to verify it's being accessed correctly
//   // List of platform utility & identity services with appropriate Ionicons names
//   const services = [
//     { title: "Print NIN (By Id)", icon: "id-card-outline" , onPress: () => router.push('/nindirectverification' as any) },
//     { title: "Print NIN (By Demography)", icon: "shield-checkmark-outline", onPress: () => router.push('/nindemographyverification' as any) },
//     { title: "NIN Validation", icon: "shield-checkmark-outline" , onPress: () => router.push('/ninvalidation' as any) },
//      { title: "Print BVN", icon: "card-outline", onPress: () => router.push('/bvnverification' as any) },
//     { title: "CAC Register ✔", icon: "business-outline", onPress: () => router.push('/cacregister' as any) },
//     { title: "CAC Returns ✔", icon: "document-text-outline", onPress: () => router.push('/cacreturns' as any) },
//     { title: "SCUML", icon: "ribbon-outline", onPress: () => router.push('/scuml-registration' as any) },
//     { title: "TIN Service", icon: "receipt-outline", onPress: () => router.push('/tinservice' as any) },
//     { title: "CAC Modifications", icon: "business-outline", onPress: () => router.push('/cacmodifications' as any) },
    
//     { title: "Airtime", icon: "phone-portrait-outline", onPress: () => router.push('/workinprogress' as any) },
//     { title: "Mobile Data", icon: "wifi-outline", onPress: () => router.push('/workinprogress' as any) },
//     { title: "Electricity", icon: "flash-outline", onPress: () => router.push('/workinprogress' as any) },
//     { title: "Cable TV", icon: "tv-outline", onPress: () => router.push('/workinprogress' as any) },
//     { title: "JAMB/WAEC", icon: "school-outline", onPress: () => router.push('/workinprogress' as any) },
//   ];

// // Make sure api_url is pulled from context
  
//   const [totalSpent, setTotalSpent] = useState<number>(0);

//   // Fetch total spent amount from backend
//   useEffect(() => {
//     const fetchTotalSpent = async () => {
//       try {
//         const response = await fetch(`${api_url}/get_total_spent.php?userId=${user?.id || userInfo?.id || 0}`);
//         const data = await response.json();
//         if (data.success) {
//           setTotalSpent(parseFloat(data.total_spent) || 0);
//         }
//       } catch (error) { 
//         console.error("Error retrieving spending metrics:", error);
//       }
//     };

//     if (user?.id || userInfo?.id) {
//       fetchTotalSpent();
//     }
//   }, [user?.id, userInfo?.id]);



//   return (
//     <SafeAreaView style={styles.safeArea}>
//       <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        
//         {/* TOP HEADER: Greeting & Profile Avatar */}
//         <View style={styles.headerRow}>
//           <View>
//             <Text style={styles.welcomeText}>Welcome back,</Text>
//             <Text style={styles.userNameText}>{userInfo?.name} 👋</Text>
//           </View>
//           <View style={styles.avatarBadge}>
//             <Text style={styles.avatarText}>{userInfo?.name.slice(0,1)}</Text>
//           </View>
//         </View>

//         {/* WALLET BALANCE CARD (50% Blue to 50% Purple Gradient) */}
//         {/* <LinearGradient
//           colors={['#2563eb', '#7c3aed']}
//           start={{ x: 0, y: 0 }}
//           end={{ x: 1, y: 1 }}
//           style={styles.walletCard}
//         >
//           <View>
//             <Text style={styles.walletLabel}>Available Balance</Text>
//             <Text style={styles.walletBalance}> NGN {user?.balance?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
//            </Text>
//           </View>
//           <TouchableOpacity style={styles.fundButton} onPress={() => router.push('/fund-wallet' as any)}>
//             <Text style={styles.fundButtonText}>+ Fund</Text>
//           </TouchableOpacity>
//         </LinearGradient> */}

//         {/* ENHANCED WALLET BALANCE CARD */}
//         <LinearGradient
//           colors={['#1e3a8a', '#2563eb', '#7c3aed']}
//           start={{ x: 0, y: 0 }}
//           end={{ x: 1, y: 1 }}
//           style={styles.walletCard}
//         >
//           {/* Card Top Row: Brand & Wallet Icon */}
//           <View style={styles.walletTopRow}>
//             <View style={styles.brandTitleRow}>
//               <Text style={styles.brandMainText}>ELEXDON PAY</Text>
//               <Text style={styles.brandSubText}> CONNECT</Text>
//             </View>
//             <View style={styles.walletHeaderIconBox}>
//               <Ionicons name="wallet-outline" size={18} color="#ffffff" />
//             </View>
//           </View>

//           {/* Middle Section: Available Balance & Fund Action */}
//           <View style={styles.walletMiddleRow}>
//             <View>
//               <Text style={styles.walletLabel}>Available Account Balance</Text>
//               <Text style={styles.walletBalance}>
//                 NGN {user?.balance?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || "0.00"}
//               </Text>
//             </View>
//             <TouchableOpacity 
//               style={styles.fundButton} 
//               activeOpacity={0.8}
//               onPress={() => router.push('/fund-wallet' as any)}
//             >
//               <Ionicons name="add" size={14} color="#ffffff" />
//               <Text style={styles.fundButtonText}>Fund</Text>
//             </TouchableOpacity>
//           </View>

//           {/* Bottom Section: Amount Spent Ledger Tracker */}
//           <View style={styles.walletBottomRow}>
//             <View>
//               <Text style={styles.spentLabel}>AMOUNT SPENT</Text>
//               <Text style={styles.spentAmount}>
//                 NGN {totalSpent ? totalSpent.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : ""}
//               </Text>
//             </View>
//             <View style={styles.chipBadge}>
//               <View style={styles.chipInner} />
//             </View>
//           </View>
//         </LinearGradient>

//         {/* QUICK STATS / NOTIFICATION BANNER */}
//         <View style={styles.noticeBox}>
//           <Text style={styles.noticeText}>⚡ Instant delivery active for all networks & verification services.</Text>
//         </View>

//         {/* SERVICES SECTION */}
//         <View style={styles.sectionHeaderRow}>
//           <Text style={styles.sectionTitle}>Digital & Utility Services</Text>
//           <Text style={styles.sectionSubLink}>See All</Text>
//         </View>

//         {/* 3-Column Grid */}
//         <View style={styles.servicesGrid}>
//           {services.map((item, index) => (
//             <TouchableOpacity 
//               key={index} 
//               style={styles.serviceCard}
//               activeOpacity={0.7}
//             onPress={item.onPress}
//             >
//               <View style={styles.serviceIconWrap}>
//                 <Ionicons name={item.icon as any} size={22} color="#7c3aed" />
//               </View>
//               <Text style={styles.serviceTitle} numberOfLines={1}>{item.title}</Text>
//             </TouchableOpacity>
//           ))}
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
//   container: {
//     padding: 10,
//     paddingBottom: 40,
//     gap: 18,
//   },
//   headerRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginTop: 10,
//   },
//   welcomeText: {
//     fontSize: 14,
//     color: '#64748b',
//     fontWeight: '500',
//   },
//   userNameText: {
//     fontSize: 22,
//     fontWeight: '900',
//     color: '#0f172a',
//     letterSpacing: -0.3,
//   },
//   avatarBadge: {
//     width: 44,
//     height: 44,
//     borderRadius: 22,
//     backgroundColor: '#e0e7ff',
//     alignItems: 'center',
//     justifyContent: 'center',
//     borderWidth: 1.5,
//     borderColor: '#c7d2fe',
//   },
//   avatarText: {
//     color: '#2563eb',
//     fontWeight: 'bold',
//     fontSize: 15,
//   },
// // walletCard: {
// //     padding: 18,
// //     borderRadius: 20,
// //     gap: 16,
// //     shadowColor: '#2563eb',
// //     shadowOffset: { width: 0, height: 8 },
// //     shadowOpacity: 0.35,
// //     shadowRadius: 12,
// //     elevation: 8,
// //     borderWidth: 1,
// //     borderColor: 'rgba(255, 255, 255, 0.15)',
// //   },
// //   walletLabel: {
// //     color: '#e0e7ff',
// //     fontSize: 13,
// //     fontWeight: '600',
// //     marginBottom: 4,
// //     textTransform: 'uppercase',
// //     letterSpacing: 0.5,
// //   },
//   // walletBalance: {
//   //   color: '#ffffff',
//   //   fontSize: 26,
//   //   fontWeight: '900',
//   // },
//   // fundButton: {
//   //   backgroundColor: 'rgba(255, 255, 255, 0.2)',
//   //   paddingHorizontal: 14,
//   //   paddingVertical: 10,
//   //   borderRadius: 10,
//   //   borderWidth: 1,
//   //   borderColor: 'rgba(255, 255, 255, 0.4)',
//   // },
//   // fundButtonText: {
//   //   color: '#ffffff',
//   //   fontWeight: 'bold',
//   //   fontSize: 13,
//   // },
//   noticeBox: {
//     backgroundColor: '#eff6ff',
//     borderWidth: 1,
//     borderColor: '#bfdbfe',
//     padding: 12,
//     borderRadius: 10,
//   },
//   noticeText: {
//     color: '#1e40af',
//     fontSize: 12,
//     fontWeight: '600',
//     lineHeight: 18,
//   },
//   sectionHeaderRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginTop: 4,
//   },
//   sectionTitle: {
//     fontSize: 18,
//     fontWeight: '800',
//     color: '#0f172a',
//     letterSpacing: -0.3,
//   },
//   sectionSubLink: {
//     fontSize: 13,
//     fontWeight: '700',
//     color: '#2563eb',
//   },
//   servicesGrid: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     flexWrap: 'wrap',
//     gap: 8, // slight spacing adjustment to accommodate the icons cleanly
//   },
//   serviceCard: {
//     width: '31.5%',
//     backgroundColor: '#ffffff',
//     paddingVertical: 12,
//     paddingHorizontal: 6,
//     borderRadius: 12,
//     borderWidth: 1.5,
//     borderColor: '#e2e8f0',
//     alignItems: 'center',
//     gap: 8,
//     shadowColor: '#0f172a',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.03,
//     shadowRadius: 4,
//     elevation: 2,
//   },
//   serviceIconWrap: {
//     backgroundColor: '#f1f5f9',
//     width: 42,
//     height: 42,
//     borderRadius: 10,
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   serviceTitle: {
//     fontSize: 12,
//     fontWeight: '700',
//     color: '#0f172a',
//     textAlign: 'center',
//   },

//   walletCard: {
//     padding: 18,
//     borderRadius: 20,
//     gap: 16,
//     shadowColor: '#2563eb',
//     shadowOffset: { width: 0, height: 8 },
//     shadowOpacity: 0.35,
//     shadowRadius: 12,
//     elevation: 8,
//     borderWidth: 1,
//     borderColor: 'rgba(255, 255, 255, 0.15)',
//   },
//   walletTopRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//   },
//   brandTitleRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   brandMainText: {
//     color: '#ffffff',
//     fontSize: 12,
//     fontWeight: '900',
//     letterSpacing: 0.8,
//   },
//   brandSubText: {
//     color: '#93c5fd',
//     fontSize: 12,
//     fontWeight: '700',
//     letterSpacing: 0.5,
//   },
//   walletHeaderIconBox: {
//     width: 32,
//     height: 32,
//     borderRadius: 8,
//     backgroundColor: 'rgba(255, 255, 255, 0.15)',
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   walletMiddleRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'flex-end',
//   },
//   walletLabel: {
//     color: '#93c5fd',
//     fontSize: 11,
//     fontWeight: '700',
//     marginBottom: 4,
//     textTransform: 'uppercase',
//     letterSpacing: 0.5,
//   },
//   walletBalance: {
//     color: '#ffffff',
//     fontSize: 24,
//     fontWeight: '900',
//     letterSpacing: -0.5,
//   },
//   fundButton: {
//     backgroundColor: 'rgba(255, 255, 255, 0.2)',
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     borderRadius: 10,
//     borderWidth: 1,
//     borderColor: 'rgba(255, 255, 255, 0.35)',
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 4,
//   },
//   fundButtonText: {
//     color: '#ffffff',
//     fontWeight: '800',
//     fontSize: 12,
//   },
//   walletBottomRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'flex-end',
//     borderTopWidth: 1,
//     borderTopColor: 'rgba(255, 255, 255, 0.15)',
//     paddingTop: 12,
//   },
//   spentLabel: {
//     color: '#cbd5e1',
//     fontSize: 10,
//     fontWeight: '800',
//     marginBottom: 2,
//     letterSpacing: 0.5,
//   },
//   spentAmount: {
//     color: '#ffffff',
//     fontSize: 14,
//     fontWeight: '800',
//   },
//   chipBadge: {
//     width: 32,
//     height: 24,
//     borderRadius: 6,
//     backgroundColor: '#eab308',
//     justifyContent: 'center',
//     padding: 3,
//     borderWidth: 1,
//     borderColor: '#ca8a04',
//   },
//   chipInner: {
//     width: '100%',
//     height: '100%',
//     borderColor: '#ca8a04',
//     borderWidth: 0.5,
//     borderRadius: 4,
//   },
  
// });




import React, { useCallback, useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  RefreshControl,
  Pressable
  
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../context/AppContext';

type Service = {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  route: string;
};

export default function HomeScreen() {
  const router = useRouter();
  const { userInfo, user, api_url } = useApp();

  const [totalSpent, setTotalSpent] = useState<number>(0);
  const [refreshing, setRefreshing] = useState(false);

  const userId = user?.id || userInfo?.id;
  const userName = userInfo?.name || user?.name || 'User';
  const avatarInitial = userName.trim().charAt(0).toUpperCase() || 'U';

  const balance = Number(user?.balance ?? 0);

  const formatCurrency = (amount: number) => {
    return `NGN ${amount.toLocaleString('en-NG', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  // All available services and their navigation routes
  const services: Service[] = [
    {
      title: 'Print NIN (By Id)',
      icon: 'id-card-outline',
      route: '/nindirectverification',
    },
    {
      title: 'Print NIN (By Demography)',
      icon: 'shield-checkmark-outline',
      route: '/nindemographyverification',
    },
    {
      title: 'NIN Validation',
      icon: 'shield-checkmark-outline',
      route: '/ninvalidation',
    },
    {
      title: 'Print BVN',
      icon: 'card-outline',
      route: '/bvnverification',
    },
    {
      title: 'CAC Register',
      icon: 'business-outline',
      route: '/cacregister',
    },
    {
      title: 'CAC Returns',
      icon: 'document-text-outline',
      route: '/cacreturns',
    },
    {
      title: 'SCUML',
      icon: 'ribbon-outline',
      route: '/scuml-registration',
    },
    {
      title: 'TIN Service',
      icon: 'receipt-outline',
      route: '/tinservice',
    },
    // {
    //   title: 'CAC Modifications',
    //   icon: 'business-outline',
    //   route: '/cacmodifications',
    // },
    {
      title: 'Airtime',
      icon: 'phone-portrait-outline',
      route: '/peyflex-airtime-recharge',
    },
    {
      title: 'Mobile Data',
      icon: 'wifi-outline',
      route: '/peyflex-data-bundle',
    },
  {
  title: 'Betting',
  icon: 'trophy-outline',
  route: '/peyflex-betting-recharge',
},
    {
      title: 'Electricity',
      icon: 'flash-outline',
      route: '/peyflex-electricity-recharge',
    },
    {
      title: 'Cable TV',
      icon: 'tv-outline',
      route: '/peyflex-cable-recharge',
    },
    {
      title: 'WAEC NECO NABTEB',
      icon: 'school-outline',
      route: '/peyflex-education-pin',
    },

  {
    title: 'JAMB/UTME',
    icon: 'school-outline' as const, // or 'document-text-outline'
    route: '/clubkonnect-jamb-pin',
  },
  {
    title: 'CRYPTO',
    icon: 'logo-bitcoin' as const, // or 'stats-chart-outline' / 'wallet-outline'
    route: '/crypto-market',
  },
  
  ];

  // Fetch total spending from the backend
  const fetchTotalSpent = useCallback(async () => {
    if (!api_url || !userId) {
      setTotalSpent(0);
      return;
    }

    try {
      const response = await fetch(
        `${api_url}/get_total_spent.php?userId=${encodeURIComponent(
          String(userId)
        )}`
      );

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }

      const data = await response.json();

      if (data?.success) {
        const amount = Number(data.total_spent);
        setTotalSpent(Number.isFinite(amount) ? amount : 0);
      }
    } catch (error) {
      console.error('Error retrieving spending metrics:', error);
    }
  }, [api_url, userId]);

  useEffect(() => {
    fetchTotalSpent();
  }, [fetchTotalSpent]);

  // Pull-to-refresh
  const onRefresh = useCallback(async () => {
    setRefreshing(true);

    try {
      await fetchTotalSpent();
    } finally {
      setRefreshing(false);
    }
  }, [fetchTotalSpent]);

  // Navigate to a service
  const handleServicePress = (route: string) => {
    router.push(route as any);
  };

  // Navigate to fund wallet
  const handleFundWallet = () => {
    router.push('/fund-wallet' as any);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#2563eb']}
            tintColor="#2563eb"
          />
        }
      >
        {/* HEADER */}
        <View style={styles.headerRow}>
          <View style={styles.headerTextContainer}>
            <Text style={styles.welcomeText}>Welcome back,</Text>

            <Text style={styles.userNameText} numberOfLines={1}>
              {userName} 👋
            </Text>
          </View>

          <View style={styles.avatarBadge}>
            <Text style={styles.avatarText}>{avatarInitial}</Text>
          </View>
        </View>

        {/* WALLET BALANCE CARD */}
        <LinearGradient
          colors={['#1e3a8a', '#2563eb', '#7c3aed']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.walletCard}
        >
          {/* Brand Header */}
          <View style={styles.walletTopRow}>
            <View style={styles.brandTitleRow}>
              <Text style={styles.brandMainText}>ELEXDON PAY</Text>
              <Text style={styles.brandSubText}> CONNECT</Text>
            </View>

            <View style={styles.walletHeaderIconBox}>
              <Ionicons
                name="wallet-outline"
                size={18}
                color="#ffffff"
              />
            </View>
          </View>

          {/* Available Balance */}
          <View style={styles.walletMiddleRow}>
            <View style={styles.balanceContainer}>
              <Text style={styles.walletLabel}>
                Available Account Balance
              </Text>

              <Text style={styles.walletBalance}>
                {formatCurrency(Number.isFinite(balance) ? balance : 0)}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.fundButton}
              activeOpacity={0.8}
              onPress={handleFundWallet}
            >
              <Ionicons name="add" size={16} color="#ffffff" />

              <Text style={styles.fundButtonText}>Fund</Text>
            </TouchableOpacity>
          </View>

          {/* Amount Spent */}
          <View style={styles.walletBottomRow}>
            <View>
              <Text style={styles.spentLabel}>AMOUNT SPENT</Text>

              <Text style={styles.spentAmount}>
                {formatCurrency(totalSpent)}
              </Text>
            </View>

            <View style={styles.chipBadge}>
              <View style={styles.chipInner} />
            </View>
          </View>
        </LinearGradient>

        {/* NOTICE BANNER */}
        <View style={styles.noticeBox}>
          <Ionicons
            name="flash"
            size={16}
            color="#1e40af"
          />

          <Text style={styles.noticeText}>
            Instant delivery active for all networks & verification services.
          </Text>
        </View>

        {/* SERVICES SECTION */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>
            Digital & Utility Services
          </Text>

          <Text style={styles.sectionSubLink}>
            See All
          </Text>
        </View>

      {/* SERVICES GRID */}
        <View style={styles.servicesGrid}>
          {services.map((item) => (
            <Pressable
              key={item.route + item.title}
              onPress={() => handleServicePress(item.route)}
              style={({ pressed }) => [
                styles.serviceCard,
                pressed && styles.serviceCardPressed,
              ]}
            >
              <View style={styles.serviceIconWrap}>
                <Ionicons
                  name={item.icon}
                  size={22}
                  color="#003ab8"
                />
              </View>

              <Text
                style={styles.serviceTitle}
                numberOfLines={2}
                adjustsFontSizeToFit
              >
                {item.title}
              </Text>
            </Pressable>
          ))}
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

  container: {
    paddingHorizontal: 12,
    paddingTop: 30,
    paddingBottom: 40,
    gap: 18,
  },

  // HEADER
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 2,
  },

  headerTextContainer: {
    flex: 1,
    marginRight: 12,
  },

  welcomeText: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },

  userNameText: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0f172a',
    letterSpacing: -0.3,
  },

  avatarBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#e0e7ff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#c7d2fe',
  },

  avatarText: {
    color: '#2563eb',
    fontWeight: 'bold',
    fontSize: 16,
  },

  // WALLET CARD
  walletCard: {
    padding: 18,
    borderRadius: 20,
    gap: 18,
    shadowColor: '#2563eb',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },

  walletTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  brandTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  brandMainText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.8,
  },

  brandSubText: {
    color: '#93c5fd',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  walletHeaderIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  walletMiddleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },

  balanceContainer: {
    flex: 1,
    marginRight: 8,
  },

  walletLabel: {
    color: '#bfdbfe',
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 5,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  walletBalance: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -0.5,
  },

  fundButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  fundButtonText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 12,
  },

  walletBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.15)',
    paddingTop: 12,
  },

  spentLabel: {
    color: '#cbd5e1',
    fontSize: 10,
    fontWeight: '800',
    marginBottom: 3,
    letterSpacing: 0.5,
  },

  spentAmount: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },

  chipBadge: {
    width: 32,
    height: 24,
    borderRadius: 6,
    backgroundColor: '#eab308',
    justifyContent: 'center',
    padding: 3,
    borderWidth: 1,
    borderColor: '#ca8a04',
  },

  chipInner: {
    width: '100%',
    height: '100%',
    borderColor: '#ca8a04',
    borderWidth: 0.5,
    borderRadius: 4,
  },

  // NOTICE
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
    padding: 12,
    borderRadius: 10,
  },

  noticeText: {
    flex: 1,
    color: '#1e40af',
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 18,
  },

  // SERVICES HEADER
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },

  sectionTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
    letterSpacing: -0.3,
  },

  sectionSubLink: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2563eb',
    marginLeft: 8,
  },

  // SERVICES GRID
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },

serviceCard: {
    width: '24.8%',
    minHeight: 100,
    // backgroundColor: '#ffffff',
    paddingVertical: 12,
    paddingHorizontal: 5,
    borderRadius: 12,
    // borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#0f172a',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.00,
    shadowRadius: 4,
    // elevation: 2,
  },
  serviceCardPressed: {
    backgroundColor: '#eff6ff',
    borderColor: '#2563eb',
  },

  serviceIconWrap: {
    backgroundColor: '#f1f5f9',
    width: 42,
    height: 42,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    color:"#2563eb"
  },

  serviceTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
    textAlign: 'center',
    lineHeight: 15,
    minHeight: 30,
  },
});
