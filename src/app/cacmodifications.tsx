// import React, { useState } from 'react';
// import {
//   SafeAreaView,
//   ScrollView,
//   View,
//   Text,
//   Pressable,
//   StyleSheet,
// } from 'react-native';

// import { Ionicons } from '@expo/vector-icons';
// import { useApp } from '@/context/AppContext';

// import RetrievalFullModal from '../components/RetrievalFullModal';
// import RetrievalCertModal from '../components/RetrievalCertModal';
// import RetrievalStatusModal from '../components/RetrievalStatusModal';
// import RetrievalMemartModal from '../components/RetrievalMemartModal';
// import ChangeCompanySecretaryModal from '../components/ChangeCompanySecretaryModal';
// import ChangeCompanyDirectorModal from '../components/ChangeCompanyDirectorModal';
// import EditDirectorShareholderModal from '../components/EditDirectorShareholderModal';
// import ChangeCompanyAddressModal from '../components/ChangeCompanyAddressModal';
// import ShareholderModificationModal from '../components/ShareholderModificationModal';
// import { useRouter } from 'expo-router/build/hooks/useRouter';

// // --- TYPES ---
// type ActiveModal =
//   | 'retrieval_full'
//   | 'retrieval_cert'
//   | 'retrieval_status'
//   | 'retrieval_memart'
//   | 'change_sec'
//   | 'change_dir'
//   | 'edit_dir_share'
//   | 'change_address'
//   | 'shareholder'
//   | null;

// interface ServiceItem {
//   id: string;
//   title: string;
//   price: number | string;
// }

// // --- COMPONENT ---
// export default function CacModificationsPortal() {
//   const { services } = useApp();
// const router = useRouter();

//   const [activeModal, setActiveModal] =
//     useState<ActiveModal>(null);

//   // --- SERVICE SELECTION ---
//   const handleCardClick = (serviceId: string) => {
//     setActiveModal(serviceId as ActiveModal);
//     console.log(`Service selected: ${serviceId}`);
//   };

//   // --- CLOSE MODAL ---
//   const handleCloseModal = () => {
//     setActiveModal(null);
//   };

//   // --- FORMAT PRICE ---
//   const formatPrice = (price: number | string) => {
//     return Number(price || 0).toLocaleString('en-NG', {
//       minimumFractionDigits: 2,
//       maximumFractionDigits: 2,
//     });
//   };


//   // Back to Dashboard
//   const handleBackToDashboard = () => {
//     router.replace("/(tabs)/home");
//   };


//   return (
//     <SafeAreaView style={styles.safeArea}>
//       <ScrollView
//         contentContainerStyle={styles.scrollContent}
//         showsVerticalScrollIndicator={false}
//       >
//         <View style={styles.portalContainer}>
//           {/* MAIN HEADER */}
//           <View style={styles.mainHeader}>
//             <View style={styles.headerTextContent}>
//               <View style={styles.titleRow}>
//                 <Text style={styles.shieldIcon}>🛡️</Text>

//                 <Text style={styles.title}>
//                   CAC Modifications & Retrieval
//                 </Text>
//               </View>

//               <Text style={styles.subtitle}>
//                 Select your required corporate service option below
//               </Text>
//             </View>
//           </View>

//           {/* SECTION HEADER */}
//           <View style={styles.sectionHeaderBox}>
//             <Ionicons
//               name="document-text-outline"
//               size={20}
//               color="#2563eb"
//             />

//             <Text style={styles.stepTitle}>
//               Available Filing Services
//             </Text>
//           </View>

//           {/* SERVICE CARDS */}
//           <View style={styles.cardGrid}>
//             {(services || []).map((item: ServiceItem) => (
//               <Pressable
//                 key={item.id}
//                 // onPress={() => handleCardClick(item.id)}
//                  onPress={() => router.push(`/workinprogress` as any)}
//                 style={({ pressed }) => [
//                   styles.serviceCard,
//                   pressed && styles.serviceCardPressed,
//                 ]}
//               >
//                 {/* SERVICE TITLE */}
//                 <View style={styles.serviceCardContent}>
//                   <Text style={styles.serviceTitleText}>
//                     {item.title}
//                   </Text>

//                   <View style={styles.cardActionIcon}>
//                     <Ionicons
//                       name="arrow-forward-circle-outline"
//                       size={24}
//                       color="#2563eb"
//                     />
//                   </View>
//                 </View>

//                 {/* CARD FOOTER */}
//                 <View style={styles.cardFooter}>
//                   <View style={styles.priceBadge}>
//                     <Text style={styles.priceBadgeText}>
//                       ₦{formatPrice(item.price)}
//                     </Text>
//                   </View>

//                   <View style={styles.actionHintContainer}>
//                     <Text style={styles.actionHint}>
//                       Select
//                     </Text>

//                     <Ionicons
//                       name="arrow-forward"
//                       size={14}
//                       color="#64748b"
//                     />
//                   </View>
//                 </View>
//               </Pressable>
//             ))}
//           </View>

// {/* Back to Dashboard Button */}
//           <Pressable
//             onPress={handleBackToDashboard}
//             style={({ pressed }) => [
//               styles.dashboardButton,
//               pressed && styles.dashboardButtonPressed,
//             ]}
//           >
//             <Ionicons
//               name="arrow-back"
//               size={20}
//               color="#0B1B48"
//             />

//             <Text style={styles.dashboardButtonText}>
//               Back to Dashboard
//             </Text>
//           </Pressable>
//         </View>
//       </ScrollView>

//       {/* MODAL HANDLERS */}

//       <RetrievalFullModal
//         isOpen={activeModal === 'retrieval_full'}
//         onClose={handleCloseModal}
//       />

//       <RetrievalCertModal
//         isOpen={activeModal === 'retrieval_cert'}
//         onClose={handleCloseModal}
//       />

//       <RetrievalStatusModal
//         isOpen={activeModal === 'retrieval_status'}
//         onClose={handleCloseModal}
//       />

//       <RetrievalMemartModal
//         isOpen={activeModal === 'retrieval_memart'}
//         onClose={handleCloseModal}
//       />

//       <ChangeCompanySecretaryModal
//         isOpen={activeModal === 'change_sec'}
//         onClose={handleCloseModal}
//       />

//       <ChangeCompanyDirectorModal
//         isOpen={activeModal === 'change_dir'}
//         onClose={handleCloseModal}
//       />

//       <EditDirectorShareholderModal
//         isOpen={activeModal === 'edit_dir_share'}
//         onClose={handleCloseModal}
//       />

//       <ChangeCompanyAddressModal
//         isOpen={activeModal === 'change_address'}
//         onClose={handleCloseModal}
//       />

//       <ShareholderModificationModal
//         isOpen={activeModal === 'shareholder'}
//         onClose={handleCloseModal}
//       />
//     </SafeAreaView>
//   );
// }

// // --- STYLES ---
// const styles = StyleSheet.create({
//   safeArea: {
//     flex: 1,
//     backgroundColor: '#f8fafc',
//   },

//   scrollContent: {
//     padding: 10,
//     paddingBottom: 30,
//   },

//   portalContainer: {
//     width: '100%',
//     maxWidth: 1000,
//     alignSelf: 'center',
//   },

//   // MAIN HEADER
//   mainHeader: {
//     backgroundColor: '#2563eb',
//     paddingHorizontal: 16,
//     paddingVertical: 14,
//     borderRadius: 10,
//     marginBottom: 10,

//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',

//     shadowColor: '#2563eb',
//     shadowOffset: {
//       width: 0,
//       height: 4,
//     },
//     shadowOpacity: 0.15,
//     shadowRadius: 6,
//     elevation: 3,
//   },

//   headerTextContent: {
//     flex: 1,
//   },

//   titleRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 6,
//     marginBottom: 2,
//   },

//   shieldIcon: {
//     fontSize: 20,
//   },

//   title: {
//     fontSize: 20,
//     fontWeight: '800',
//     color: '#ffffff',
//     flexShrink: 1,
//   },

//   subtitle: {
//     color: '#93c5fd',
//     fontSize: 13,
//     marginTop: 3,
//   },

//   // SECTION HEADER
//   sectionHeaderBox: {
//     backgroundColor: '#ffffff',
//     borderWidth: 1,
//     borderColor: '#e2e8f0',
//     borderRadius: 10,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     marginBottom: 10,

//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 8,

//     shadowColor: '#000',
//     shadowOffset: {
//       width: 0,
//       height: 1,
//     },
//     shadowOpacity: 0.02,
//     shadowRadius: 3,
//     elevation: 1,
//   },

//   stepTitle: {
//     fontSize: 16,
//     color: '#0f172a',
//     fontWeight: '700',
//   },

//   // CARD GRID
//   cardGrid: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     gap: 10,
//   },

//   // SERVICE CARD
//   serviceCard: {
//     backgroundColor: '#ffffff',
//     borderWidth: 1,
//     borderColor: '#e2e8f0',
//     borderRadius: 10,
//     padding: 12,

//     width: '100%',

//     flexDirection: 'column',
//     justifyContent: 'space-between',
//     gap: 10,

//     shadowColor: '#000',
//     shadowOffset: {
//       width: 0,
//       height: 1,
//     },
//     shadowOpacity: 0.02,
//     shadowRadius: 3,
//     elevation: 1,
//   },

//   serviceCardPressed: {
//     borderColor: '#2563eb',
//     backgroundColor: '#f8fafc',
//     transform: [{ scale: 0.99 }],
//     elevation: 3,
//   },

//   serviceCardContent: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     gap: 8,
//   },

//   serviceTitleText: {
//     flex: 1,
//     fontSize: 14,
//     color: '#1e293b',
//     fontWeight: '700',
//     lineHeight: 20,
//   },

//   cardActionIcon: {
//     marginLeft: 4,
//   },

//   // CARD FOOTER
//   cardFooter: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',

//     borderTopWidth: 1,
//     borderTopColor: '#f1f5f9',

//     paddingTop: 8,
//     marginTop: 'auto',
//   },

//   priceBadge: {
//     backgroundColor: '#eff6ff',
//     borderWidth: 1,
//     borderColor: '#dbeafe',
//     paddingHorizontal: 8,
//     paddingVertical: 5,
//     borderRadius: 6,
//   },

//   priceBadgeText: {
//     fontSize: 13,
//     fontWeight: '800',
//     color: '#2563eb',
//   },

//   actionHintContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 4,
//   },

//   actionHint: {
//     fontSize: 12,
//     color: '#64748b',
//     fontWeight: '600',
//   },
//   // Back to Dashboard
//   dashboardButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     backgroundColor: "#F1F5F9",
//     paddingVertical: 10,
//     paddingHorizontal: 14,
//     borderRadius: 10,
//     marginTop: 24,
//     gap: 8,
//   },

//   dashboardButtonPressed: {
//     backgroundColor: "#E2E8F0",
//   },

//   dashboardButtonText: {
//     color: "#0B1B48",
//     fontSize: 15,
//     fontWeight: "600",
//   },
// });




import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useApp } from '@/context/AppContext';

// import RetrievalFullModal from '../components/RetrievalFullModal';
// import RetrievalCertModal from '../components/RetrievalCertModal';
// import RetrievalStatusModal from '../components/RetrievalStatusModal';
// import RetrievalMemartModal from '../components/RetrievalMemartModal';
// import ChangeCompanySecretaryModal from '../components/ChangeCompanySecretaryModal';
// import ChangeCompanyDirectorModal from '../components/ChangeCompanyDirectorModal';
// import EditDirectorShareholderModal from '../components/EditDirectorShareholderModal';
// import ChangeCompanyAddressModal from '../components/ChangeCompanyAddressModal';
// import ShareholderModificationModal from '../components/ShareholderModificationModal';
import { useRouter } from 'expo-router/build/hooks/useRouter';

// --- TYPES ---
type ActiveModal =
  | 'retrieval_full'
  | 'retrieval_cert'
  | 'retrieval_status'
  | 'retrieval_memart'
  | 'change_sec'
  | 'change_dir'
  | 'edit_dir_share'
  | 'change_address'
  | 'shareholder'
  | null;

interface ServiceItem {
  id: string;
  title: string;
  price: number | string;
}

// --- COMPONENT ---
export default function CacModificationsPortal() {
  const { services } = useApp();
const router = useRouter();

  const [activeModal, setActiveModal] =
    useState<ActiveModal>(null);

  // --- SERVICE SELECTION ---
  const handleCardClick = (serviceId: string) => {
    setActiveModal(serviceId as ActiveModal);
    console.log(`Service selected: ${serviceId}`);
  };

  // --- CLOSE MODAL ---
  const handleCloseModal = () => {
    setActiveModal(null);
  };

  // --- FORMAT PRICE ---
  const formatPrice = (price: number | string) => {
    return Number(price || 0).toLocaleString('en-NG', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };


  // Back to Dashboard
  const handleBackToDashboard = () => {
    router.replace("/(tabs)/home");
  };


  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.portalContainer}>
          {/* MAIN HEADER */}
          <View style={styles.mainHeader}>
            <View style={styles.headerTextContent}>
              <View style={styles.titleRow}>
                <Text style={styles.shieldIcon}>🛡️</Text>

                <Text style={styles.title}>
                  CAC Modifications & Retrieval
                </Text>
              </View>

              <Text style={styles.subtitle}>
                Select your required corporate service option below
              </Text>
            </View>
          </View>

          {/* SECTION HEADER */}
          <View style={styles.sectionHeaderBox}>
            <Ionicons
              name="document-text-outline"
              size={20}
              color="#2563eb"
            />

            <Text style={styles.stepTitle}>
              Available Filing Services
            </Text>
          </View>

          {/* SERVICE CARDS */}
          <View style={styles.cardGrid}>
            {(services || []).map((item: ServiceItem) => (
              <Pressable
                key={item.id}
                // onPress={() => handleCardClick(item.id)}
                 onPress={() => router.push(`/workinprogress` as any)}
                style={({ pressed }) => [
                  styles.serviceCard,
                  pressed && styles.serviceCardPressed,
                ]}
              >
                {/* SERVICE TITLE */}
                <View style={styles.serviceCardContent}>
                  <Text style={styles.serviceTitleText}>
                    {item.title}
                  </Text>

                  <View style={styles.cardActionIcon}>
                    <Ionicons
                      name="arrow-forward-circle-outline"
                      size={24}
                      color="#2563eb"
                    />
                  </View>
                </View>

                {/* CARD FOOTER */}
                <View style={styles.cardFooter}>
                  <View style={styles.priceBadge}>
                    <Text style={styles.priceBadgeText}>
                      ₦{formatPrice(item.price)}
                    </Text>
                  </View>

                  <View style={styles.actionHintContainer}>
                    <Text style={styles.actionHint}>
                      Select
                    </Text>

                    <Ionicons
                      name="arrow-forward"
                      size={14}
                      color="#64748b"
                    />
                  </View>
                </View>
              </Pressable>
            ))}
          </View>

{/* Back to Dashboard Button */}
          <Pressable
            onPress={handleBackToDashboard}
            style={({ pressed }) => [
              styles.dashboardButton,
              pressed && styles.dashboardButtonPressed,
            ]}
          >
            <Ionicons
              name="arrow-back"
              size={20}
              color="#0B1B48"
            />

            <Text style={styles.dashboardButtonText}>
              Back to Dashboard
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* MODAL HANDLERS */}
{/* 
      <RetrievalFullModal
        isOpen={activeModal === 'retrieval_full'}
        onClose={handleCloseModal}
      />

      <RetrievalCertModal
        isOpen={activeModal === 'retrieval_cert'}
        onClose={handleCloseModal}
      />

      <RetrievalStatusModal
        isOpen={activeModal === 'retrieval_status'}
        onClose={handleCloseModal}
      />

      <RetrievalMemartModal
        isOpen={activeModal === 'retrieval_memart'}
        onClose={handleCloseModal}
      />

      <ChangeCompanySecretaryModal
        isOpen={activeModal === 'change_sec'}
        onClose={handleCloseModal}
      />

      <ChangeCompanyDirectorModal
        isOpen={activeModal === 'change_dir'}
        onClose={handleCloseModal}
      />

      <EditDirectorShareholderModal
        isOpen={activeModal === 'edit_dir_share'}
        onClose={handleCloseModal}
      />

      <ChangeCompanyAddressModal
        isOpen={activeModal === 'change_address'}
        onClose={handleCloseModal}
      />

      <ShareholderModificationModal
        isOpen={activeModal === 'shareholder'}
        onClose={handleCloseModal}
      /> */}
    </SafeAreaView>
  );
}

// --- STYLES ---
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },

  scrollContent: {
    padding: 10,
    paddingBottom: 30,
    paddingTop:40
  },

  portalContainer: {
    width: '100%',
    maxWidth: 1000,
    alignSelf: 'center',
  },

  // MAIN HEADER
  mainHeader: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 10,
    marginBottom: 10,

    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',

    shadowColor: '#2563eb',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },

  headerTextContent: {
    flex: 1,
  },

  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },

  shieldIcon: {
    fontSize: 20,
  },

  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#ffffff',
    flexShrink: 1,
  },

  subtitle: {
    color: '#93c5fd',
    fontSize: 13,
    marginTop: 3,
  },

  // SECTION HEADER
  sectionHeaderBox: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,

    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.02,
    shadowRadius: 3,
    elevation: 1,
  },

  stepTitle: {
    fontSize: 16,
    color: '#0f172a',
    fontWeight: '700',
  },

  // CARD GRID
  cardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },

  // SERVICE CARD
  serviceCard: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    padding: 12,

    width: '100%',

    flexDirection: 'column',
    justifyContent: 'space-between',
    gap: 10,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.02,
    shadowRadius: 3,
    elevation: 1,
  },

  serviceCardPressed: {
    borderColor: '#2563eb',
    backgroundColor: '#f8fafc',
    transform: [{ scale: 0.99 }],
    elevation: 3,
  },

  serviceCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },

  serviceTitleText: {
    flex: 1,
    fontSize: 14,
    color: '#1e293b',
    fontWeight: '700',
    lineHeight: 20,
  },

  cardActionIcon: {
    marginLeft: 4,
  },

  // CARD FOOTER
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',

    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',

    paddingTop: 8,
    marginTop: 'auto',
  },

  priceBadge: {
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#dbeafe',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
  },

  priceBadgeText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#2563eb',
  },

  actionHintContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  actionHint: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
  },
  // Back to Dashboard
  dashboardButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F1F5F9",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    marginTop: 24,
    gap: 8,
  },

  dashboardButtonPressed: {
    backgroundColor: "#E2E8F0",
  },

  dashboardButtonText: {
    color: "#0B1B48",
    fontSize: 15,
    fontWeight: "600",
  },
});