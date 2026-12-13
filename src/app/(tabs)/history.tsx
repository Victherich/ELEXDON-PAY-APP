// import React, { useState } from 'react';
// import { 
//   StyleSheet, 
//   Text, 
//   View, 
//   ScrollView, 
//   TouchableOpacity, 
//   SafeAreaView 
// } from 'react-native';
// import { Ionicons } from '@expo/vector-icons';

// export default function HistoryScreen() {
//   const [activeTab, setActiveTab] = useState('All');

//   // Dummy transaction history list
//   const transactions = [
//     { 
//       id: '1', 
//       title: 'Print NIN Slip', 
//       category: 'Identity', 
//       date: 'Today, 2:45 PM', 
//       amount: '-₦1,000.00', 
//       status: 'success', 
//       icon: 'id-card-outline' 
//     },
//     { 
//       id: '2', 
//       title: 'Wallet Funding', 
//       category: 'Deposit', 
//       date: 'Yesterday, 10:15 AM', 
//       amount: '+₦25,000.00', 
//       status: 'success', 
//       icon: 'wallet-outline' 
//     },
//     { 
//       id: '3', 
//       title: 'MTN 1GB Data Bundle', 
//       category: 'Utilities', 
//       date: 'Oct 24, 2026', 
//       amount: '-₦500.00', 
//       status: 'success', 
//       icon: 'wifi-outline' 
//     },
//     { 
//       id: '4', 
//       title: 'CAC Business Registration', 
//       category: 'Legal', 
//       date: 'Oct 20, 2026', 
//       amount: '-₦15,000.00', 
//       status: 'pending', 
//       icon: 'business-outline' 
//     },
//     { 
//       id: '5', 
//       title: 'Electricity Token (AEDC)', 
//       category: 'Utilities', 
//       date: 'Oct 18, 2026', 
//       amount: '-₦5,000.00', 
//       status: 'failed', 
//       icon: 'flash-outline' 
//     },
//   ];

//   // Filter logic based on active tab
//   const filteredTransactions = transactions.filter(tx => {
//     if (activeTab === 'Successful') return tx.status === 'success';
//     if (activeTab === 'Pending') return tx.status === 'pending' || tx.status === 'failed';
//     return true; // 'All'
//   });

//   return (
//     <SafeAreaView style={styles.safeArea}>
//       <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        
//         {/* HEADER */}
//         <View style={styles.headerRow}>
//           <Text style={styles.headerTitle}>Transaction History</Text>
//           <TouchableOpacity style={styles.filterButton}>
//             <Ionicons name="filter-outline" size={16} color="#2563eb" />
//             <Text style={styles.filterButtonText}>Filter</Text>
//           </TouchableOpacity>
//         </View>

//         {/* FILTER TABS */}
//         <View style={styles.tabContainer}>
//           {['All', 'Successful', 'Pending'].map((tab) => (
//             <TouchableOpacity
//               key={tab}
//               style={[styles.tabItem, activeTab === tab && styles.activeTabItem]}
//               activeOpacity={0.7}
//               onPress={() => setActiveTab(tab)}
//             >
//               <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
//                 {tab}
//               </Text>
//             </TouchableOpacity>
//           ))}
//         </View>

//         {/* TRANSACTION LIST */}
//         <View style={styles.listContainer}>
//           {filteredTransactions.length > 0 ? (
//             filteredTransactions.map((item) => (
//               <TouchableOpacity 
//                 key={item.id} 
//                 style={styles.txCard}
//                 activeOpacity={0.7}
//                 onPress={() => {
//                   // View transaction details action
//                 }}
//               >
//                 <View style={styles.txLeft}>
//                   <View style={[
//                     styles.iconBox, 
//                     item.status === 'success' && styles.successIconBox,
//                     item.status === 'failed' && styles.failedIconBox,
//                     item.status === 'pending' && styles.pendingIconBox,
//                   ]}>
//                     <Ionicons 
//                       name={item.icon as any} 
//                       size={20} 
//                       color={
//                         item.status === 'success' ? '#2563eb' : 
//                         item.status === 'failed' ? '#dc2626' : '#d97706'
//                       } 
//                     />
//                   </View>
//                   <View style={styles.txInfo}>
//                     <Text style={styles.txTitle} numberOfLines={1}>{item.title}</Text>
//                     <Text style={styles.txCategory}>{item.category} • <Text style={styles.txDate}>{item.date}</Text></Text>
//                   </View>
//                 </View>

//                 <View style={styles.txRight}>
//                   <Text style={[
//                     styles.txAmount,
//                     item.amount.startsWith('+') ? styles.amountPositive : styles.amountNegative
//                   ]}>
//                     {item.amount}
//                   </Text>
//                   <View style={[
//                     styles.statusBadge,
//                     item.status === 'success' && styles.badgeSuccess,
//                     item.status === 'pending' && styles.badgePending,
//                     item.status === 'failed' && styles.badgeFailed,
//                   ]}>
//                     <Text style={[
//                       styles.statusText,
//                       item.status === 'success' && styles.statusTextSuccess,
//                       item.status === 'pending' && styles.statusTextPending,
//                       item.status === 'failed' && styles.statusTextFailed,
//                     ]}>
//                       {item.status.toUpperCase()}
//                     </Text>
//                   </View>
//                 </View>
//               </TouchableOpacity>
//             ))
//           ) : (
//             <View style={styles.emptyBox}>
//               <Ionicons name="receipt-outline" size={48} color="#94a3b8" />
//               <Text style={styles.emptyText}>No transactions found</Text>
//             </View>
//           )}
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
//     padding: 16,
//     paddingBottom: 40,
//     gap: 18,
//   },
//   headerRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginTop: 10,
//   },
//   headerTitle: {
//     fontSize: 24,
//     fontWeight: '900',
//     color: '#0f172a',
//     letterSpacing: -0.5,
//   },
//   filterButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 6,
//     backgroundColor: '#eff6ff',
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     borderRadius: 10,
//     borderWidth: 1,
//     borderColor: '#bfdbfe',
//   },
//   filterButtonText: {
//     fontSize: 13,
//     fontWeight: '700',
//     color: '#2563eb',
//   },
//   tabContainer: {
//     flexDirection: 'row',
//     backgroundColor: '#e2e8f0',
//     borderRadius: 12,
//     padding: 4,
//     gap: 4,
//   },
//   tabItem: {
//     flex: 1,
//     paddingVertical: 10,
//     alignItems: 'center',
//     borderRadius: 10,
//   },
//   activeTabItem: {
//     backgroundColor: '#ffffff',
//     shadowColor: '#0f172a',
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.05,
//     shadowRadius: 2,
//     elevation: 2,
//   },
//   tabText: {
//     fontSize: 13,
//     fontWeight: '700',
//     color: '#64748b',
//   },
//   activeTabText: {
//     color: '#2563eb',
//   },
//   listContainer: {
//     gap: 12,
//   },
//   txCard: {
//     backgroundColor: '#ffffff',
//     borderRadius: 14,
//     padding: 14,
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     borderWidth: 1.5,
//     borderColor: '#e2e8f0',
//     shadowColor: '#0f172a',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.03,
//     shadowRadius: 4,
//     elevation: 2,
//   },
//   txLeft: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 12,
//     flex: 1,
//     marginRight: 8,
//   },
//   iconBox: {
//     width: 42,
//     height: 42,
//     borderRadius: 12,
//     alignItems: 'center',
//     justifyContent: 'center',
//     backgroundColor: '#eff6ff',
//   },
//   successIconBox: {
//     backgroundColor: '#eff6ff',
//   },
//   pendingIconBox: {
//     backgroundColor: '#fef3c7',
//   },
//   failedIconBox: {
//     backgroundColor: '#fee2e2',
//   },
//   txInfo: {
//     gap: 3,
//     flex: 1,
//   },
//   txTitle: {
//     fontSize: 14,
//     fontWeight: '800',
//     color: '#0f172a',
//   },
//   txCategory: {
//     fontSize: 11,
//     color: '#64748b',
//     fontWeight: '600',
//   },
//   txDate: {
//     color: '#94a3b8',
//     fontWeight: '500',
//   },
//   txRight: {
//     alignItems: 'flex-end',
//     gap: 4,
//   },
//   txAmount: {
//     fontSize: 14,
//     fontWeight: '900',
//   },
//   amountPositive: {
//     color: '#16a34a',
//   },
//   amountNegative: {
//     color: '#0f172a',
//   },
//   statusBadge: {
//     paddingHorizontal: 6,
//     paddingVertical: 2,
//     borderRadius: 6,
//   },
//   badgeSuccess: {
//     backgroundColor: '#dcfce7',
//   },
//   badgePending: {
//     backgroundColor: '#fef3c7',
//   },
//   badgeFailed: {
//     backgroundColor: '#fee2e2',
//   },
//   statusText: {
//     fontSize: 9,
//     fontWeight: '800',
//   },
//   statusTextSuccess: {
//     color: '#16a34a',
//   },
//   statusTextPending: {
//     color: '#d97706',
//   },
//   statusTextFailed: {
//     color: '#dc2626',
//   },
//   emptyBox: {
//     alignItems: 'center',
//     justifyContent: 'center',
//     paddingVertical: 60,
//     gap: 10,
//   },
//   emptyText: {
//     color: '#94a3b8',
//     fontSize: 14,
//     fontWeight: '700',
//   },
// });


import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity, 
  SafeAreaView, 
  TextInput,
  ActivityIndicator,
  Modal
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../context/AppContext'; // Adjust relative import path based on your folder setup

interface TransactionItem {
  id?: string | number;
  reference: string;
  service: string;
  recipient?: string;
  amount: string | number;
  initial_balance?: string | number;
  final_balance?: string | number;
  status: string;
  created_at: string;
  slip?: string;
  response?: string;
}

export default function HistoryScreen() {
  const { user, api_url } = useApp();
  
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [activeTab, setActiveTab] = useState<string>('All');

  // Modal State for viewing single transaction details
  const [selectedTx, setSelectedTx] = useState<TransactionItem | null>(null);

  // Fetch Transaction History from Backend
  const fetchHistory = async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }
    
    setLoading(true);
    try {
      const response = await fetch(`${api_url}/get_transaction_history.php?userId=${user.id}`);
      const data = await response.json();
      
      if (data.success && Array.isArray(data.data)) {
        setTransactions(data.data);
      } else {
        setTransactions([]);
      }
    } catch (error) {
      console.error("Error retrieving ledger records:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [user?.id]);

  // Dynamic Icon Selection based on Service Type
  const getServiceIcon = (serviceName: string) => {
    const s = serviceName.toLowerCase();
    if (s.includes('wallet') || s.includes('deposit') || s.includes('top-up')) return 'wallet-outline';
    if (s.includes('nin') || s.includes('identity') || s.includes('bvn')) return 'id-card-outline';
    if (s.includes('data') || s.includes('airtime') || s.includes('wifi')) return 'wifi-outline';
    if (s.includes('electric') || s.includes('utility') || s.includes('power')) return 'flash-outline';
    if (s.includes('business') || s.includes('cac')) return 'business-outline';
    return 'receipt-outline';
  };

  // Filter Transactions by Search Term & Active Status Tab
  const filteredTransactions = transactions.filter((tx) => {
    const matchesSearch = 
      tx.reference?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.service?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.recipient?.toLowerCase().includes(searchTerm.toLowerCase());

    const statusLower = tx.status?.toLowerCase() || '';

    if (activeTab === 'Successful') {
      return matchesSearch && (statusLower === 'success' || statusLower === 'completed');
    }
    if (activeTab === 'Pending') {
      return matchesSearch && (statusLower !== 'success' && statusLower !== 'completed');
    }

    return matchesSearch;
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        
        {/* HEADER */}
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Transaction History</Text>
          <TouchableOpacity style={styles.refreshButton} onPress={fetchHistory}>
            <Ionicons name="refresh-outline" size={16} color="#2563eb" />
            <Text style={styles.refreshButtonText}>Refresh</Text>
          </TouchableOpacity>
        </View>

        {/* SEARCH BAR */}
        <View style={styles.searchBarContainer}>
          <Ionicons name="search-outline" size={18} color="#94a3b8" />
          <TextInput 
            style={styles.searchInputField}
            placeholder="Search by reference, service or target..."
            placeholderTextColor="#94a3b8"
            value={searchTerm}
            onChangeText={setSearchTerm}
          />
          {searchTerm.length > 0 && (
            <TouchableOpacity onPress={() => setSearchTerm('')}>
              <Ionicons name="close-circle" size={18} color="#94a3b8" />
            </TouchableOpacity>
          )}
        </View>

        {/* FILTER TABS */}
        {/* <View style={styles.tabContainer}>
          {['All', 'Successful', 'Pending'].map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tabItem, activeTab === tab && styles.activeTabItem]}
              activeOpacity={0.7}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View> */}

        {/* TRANSACTION LIST CONTAINER */}
        <View style={styles.listContainer}>
          {loading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" color="#2563eb" />
              <Text style={styles.loadingText}>Fetching transaction records...</Text>
            </View>
          ) : filteredTransactions.length > 0 ? (
            filteredTransactions.map((item, idx) => {
              const statusLower = item.status?.toLowerCase() || '';
              const isSuccess = statusLower === 'success' || statusLower === 'completed';
              const isFailed = statusLower === 'failed' || statusLower === 'cancelled';
              const isPending = !isSuccess && !isFailed;

              const isDeposit = item.service?.toLowerCase().includes('wallet') || item.service?.toLowerCase().includes('top-up');

              return (
                <TouchableOpacity 
                  key={item.id || idx} 
                  style={styles.txCard}
                  activeOpacity={0.75}
                  onPress={() => setSelectedTx(item)}
                >
                  <View style={styles.txLeft}>
                    <View style={[
                      styles.iconBox, 
                      isSuccess && styles.successIconBox,
                      isFailed && styles.failedIconBox,
                      isPending && styles.pendingIconBox,
                    ]}>
                      <Ionicons 
                        name={getServiceIcon(item.service)} 
                        size={20} 
                        color={
                          isSuccess ? '#2563eb' : 
                          isFailed ? '#dc2626' : '#d97706'
                        } 
                      />
                    </View>

                    <View style={styles.txInfo}>
                      <Text style={styles.txTitle} numberOfLines={1}>
                        {item.service}
                      </Text>
                      <Text style={styles.txSubtext} numberOfLines={1}>
                        Ref: {item.reference}
                      </Text>
                      <Text style={styles.txDate}>{item.created_at}</Text>
                    </View>
                  </View>

                  <View style={styles.txRight}>
                    <Text style={[
                      styles.txAmount,
                      isDeposit ? styles.amountPositive : styles.amountNegative
                    ]}>
                      {isDeposit ? '+' : '-'}₦{parseFloat(String(item.amount || 0)).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </Text>

                    <View style={[
                      styles.statusBadge,
                      isSuccess && styles.badgeSuccess,
                      isPending && styles.badgePending,
                      isFailed && styles.badgeFailed,
                    ]}>
                      <Text style={[
                        styles.statusText,
                        isSuccess && styles.statusTextSuccess,
                        isPending && styles.statusTextPending,
                        isFailed && styles.statusTextFailed,
                      ]}>
                        {item.status?.toUpperCase()}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })
          ) : (
            <View style={styles.emptyBox}>
              <Ionicons name="receipt-outline" size={48} color="#94a3b8" />
              <Text style={styles.emptyText}>No matching transaction records found</Text>
            </View>
          )}
        </View>

      </ScrollView>

      {/* TRANSACTION DETAILS MODAL */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={!!selectedTx}
        onRequestClose={() => setSelectedTx(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Transaction Details</Text>
              <TouchableOpacity onPress={() => setSelectedTx(null)}>
                <Ionicons name="close" size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            {selectedTx && (
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.modalBody}>
                <View style={styles.modalAmountWrap}>
                  <Text style={styles.modalAmountText}>
                    ₦{parseFloat(String(selectedTx.amount || 0)).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </Text>
                  <Text style={styles.modalServiceText}>{selectedTx.service}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Reference ID</Text>
                  <Text style={[styles.detailValue, styles.monoText]}>{selectedTx.reference}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Recipient / Target</Text>
                  <Text style={styles.detailValue}>{selectedTx.recipient || 'N/A'}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Slip / Ticket</Text>
                  <Text style={styles.detailValue}>{selectedTx.slip || 'N/A'}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Initial Balance</Text>
                  <Text style={styles.detailValue}>
                    ₦{parseFloat(String(selectedTx.initial_balance || 0)).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Final Balance</Text>
                  <Text style={styles.detailValue}>
                    ₦{parseFloat(String(selectedTx.final_balance || 0)).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Date</Text>
                  <Text style={styles.detailValue}>{selectedTx.created_at}</Text>
                </View>

                {selectedTx.response ? (
                  <View style={styles.responseBox}>
                    <Text style={styles.responseTitle}>Gateway Response:</Text>
                    <Text style={styles.responseText}>{selectedTx.response}</Text>
                  </View>
                ) : null}

                <TouchableOpacity 
                  style={styles.closeModalBtn}
                  onPress={() => setSelectedTx(null)}
                >
                  <Text style={styles.closeModalBtnText}>Close</Text>
                </TouchableOpacity>
              </ScrollView>
            )}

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
    padding: 16,
    paddingTop:30,
    paddingBottom: 40,
    gap: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#0f172a',
    letterSpacing: -0.5,
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#eff6ff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  refreshButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2563eb',
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  searchInputField: {
    flex: 1,
    fontSize: 14,
    color: '#0f172a',
    fontWeight: '500',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#e2e8f0',
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  activeTabItem: {
    backgroundColor: '#ffffff',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748b',
  },
  activeTabText: {
    color: '#2563eb',
  },
  listContainer: {
    gap: 12,
  },
  loadingBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
    gap: 12,
  },
  loadingText: {
    color: '#64748b',
    fontSize: 14,
    fontWeight: '600',
  },
  txCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 2,
  },
  txLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 8,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#eff6ff',
  },
  successIconBox: {
    backgroundColor: '#eff6ff',
  },
  pendingIconBox: {
    backgroundColor: '#fef3c7',
  },
  failedIconBox: {
    backgroundColor: '#fee2e2',
  },
  txInfo: {
    gap: 2,
    flex: 1,
  },
  txTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  txSubtext: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '600',
  },
  txDate: {
    fontSize: 11,
    color: '#94a3b8',
    fontWeight: '500',
  },
  txRight: {
    alignItems: 'flex-end',
    gap: 6,
  },
  txAmount: {
    fontSize: 14,
    fontWeight: '900',
  },
  amountPositive: {
    color: '#16a34a',
  },
  amountNegative: {
    color: '#0f172a',
  },
  statusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeSuccess: {
    backgroundColor: '#dcfce7',
  },
  badgePending: {
    backgroundColor: '#fef3c7',
  },
  badgeFailed: {
    backgroundColor: '#fee2e2',
  },
  statusText: {
    fontSize: 9,
    fontWeight: '800',
  },
  statusTextSuccess: {
    color: '#16a34a',
  },
  statusTextPending: {
    color: '#d97706',
  },
  statusTextFailed: {
    color: '#dc2626',
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 10,
  },
  emptyText: {
    color: '#94a3b8',
    fontSize: 14,
    fontWeight: '700',
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom:120,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0f172a',
  },
  modalBody: {
    gap: 14,
  },
  modalAmountWrap: {
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    padding: 16,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  modalAmountText: {
    fontSize: 26,
    fontWeight: '900',
    color: '#0f172a',
  },
  modalServiceText: {
    fontSize: 14,
    color: '#2563eb',
    fontWeight: '700',
    marginTop: 4,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  detailLabel: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: '600',
  },
  detailValue: {
    fontSize: 13,
    color: '#0f172a',
    fontWeight: '700',
  },
  monoText: {
    // fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontSize: 12,
  },
  responseBox: {
    backgroundColor: '#fffbe6',
    borderWidth: 1,
    borderColor: '#ffe58f',
    borderRadius: 12,
    padding: 12,
    marginTop: 6,
  },
  responseTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#d97706',
    marginBottom: 4,
  },
  responseText: {
    fontSize: 12,
    color: '#78350f',
  },
  closeModalBtn: {
    backgroundColor: '#2563eb',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 14,
  },
  closeModalBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: 'bold',
  },
});