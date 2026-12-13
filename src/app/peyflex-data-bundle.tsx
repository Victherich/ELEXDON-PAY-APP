import React, { useCallback, useContext, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Pressable
} from 'react-native';
import { useApp } from '@/context/AppContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

interface DataNetwork {
  identifier: string;
  name: string;
}

interface DataPlan {
  plan_code: string | number;
  label?: string;
  amount: number | string;
}

interface TransactionReceipt {
  id: string;
  reference: string;
  service: string;
  recipient: string;
  amount: number;
  initial_balance: number;
  final_balance: number;
  status: string;
  created_at: string;
}

interface AppContextValue {
  api_url?: string;
  user?: {
    id?: number | string;
  } | null;
}

const getAccentByIdentifier = (identifier = ''): string => {
  const key = String(identifier).toLowerCase();
  if (key.includes('mtn')) return '#ca8a04';
  if (key.includes('glo')) return '#16a34a';
  if (key.includes('airtel')) return '#dc2626';
  if (key.includes('9mobile') || key.includes('etisalat')) return '#0d9488';
  return '#2563eb';
};

const formatNaira = (value: number | string = 0): string =>
  `₦${Number(value || 0).toLocaleString('en-NG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function PeyflexDataBundleNative(): React.JSX.Element {
  const { api_url, user, fetchUserProfileById } = useApp();
  const userId = user?.id;
  const cleanApiUrl = api_url ? api_url.replace(/\/+$/, '') : '';
  const apiBaseUrl = cleanApiUrl ? `${cleanApiUrl}/peyflex` : '';
    const router = useRouter();

  const [networks, setNetworks] = useState<DataNetwork[]>([]);
  const [selectedNetwork, setSelectedNetwork] = useState<string>('');
  const [plans, setPlans] = useState<DataPlan[]>([]);
  const [selectedPlanCode, setSelectedPlanCode] = useState<string>('');
  const [loadingNetworks, setLoadingNetworks] = useState<boolean>(false);
  const [loadingPlans, setLoadingPlans] = useState<boolean>(false);

  const [balance, setBalance] = useState<number>(0);
  const [loadingWallet, setLoadingWallet] = useState<boolean>(false);
  const [phone, setPhone] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [lastReceipt, setLastReceipt] = useState<TransactionReceipt | null>(null);
  const [fetchError, setFetchError] = useState<string>('');

const loadDataNetworks = useCallback(async (): Promise<void> => {
    if (!apiBaseUrl) {
      setFetchError('Missing API base URL in Context.');
      return;
    }
    setLoadingNetworks(true);
    setFetchError('');
    try {
      const res = await fetch(`${apiBaseUrl}/get_data_networks.php`);
      const text = await res.text();
      const data = JSON.parse(text);
      const list: DataNetwork[] = Array.isArray(data?.networks)
        ? data.networks
        : Array.isArray(data?.data)
        ? data.data
        : [];

      if (list.length > 0) {
        setNetworks(list);
        setSelectedNetwork((prev) =>
          list.some((n) => String(n.identifier) === prev)
            ? prev
            : String(list[0].identifier)
        );
      } else {
        setNetworks([]);
      }
    } catch (err) {
      console.error('Failed to load Peyflex data networks:', err);
      setFetchError('Could not load data networks.');
    } finally {
      setLoadingNetworks(false);
    }
  }, [apiBaseUrl]);

  const loadDataPlans = useCallback(
    async (networkId: string): Promise<void> => {
      if (!apiBaseUrl || !networkId) return;
      setLoadingPlans(true);
      setPlans([]);
      setSelectedPlanCode('');
      try {
        const res = await fetch(
          `${apiBaseUrl}/get_data_plans.php?network=${encodeURIComponent(networkId)}`
        );
        const text = await res.text();
        const data = JSON.parse(text);
        const planList: DataPlan[] = Array.isArray(data?.plans)
          ? data.plans
          : Array.isArray(data?.data)
          ? data.data
          : [];

        setPlans(planList);
        if (planList.length > 0) {
          setSelectedPlanCode(String(planList[0].plan_code));
        }
      } catch (err) {
        console.error('Failed to load Peyflex data plans:', err);
        setFetchError('Could not load data plans for selected network.');
      } finally {
        setLoadingPlans(false);
      }
    },
    [apiBaseUrl]
  );

  const loadWalletBalance = useCallback(async (): Promise<void> => {
    if (!apiBaseUrl || !userId) return;
    setLoadingWallet(true);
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

      if (rawBalance !== undefined && rawBalance !== null && Number.isFinite(Number(rawBalance))) {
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
    loadDataNetworks();
    loadWalletBalance();
  }, [loadDataNetworks, loadWalletBalance]);

  useEffect(() => {
    if (selectedNetwork) {
      loadDataPlans(selectedNetwork);
    }
  }, [selectedNetwork, loadDataPlans]);

  const activePlan =
    plans.find((p) => String(p.plan_code) === selectedPlanCode) || null;
  const planAmount = activePlan ? Number(activePlan.amount || 0) : 0;
  const cleanPhone = phone.replace(/\D/g, '');

  const validateForm = (): string | null => {
    if (!userId) {
      return 'User session missing. Please sign in again.';
    }
    if (!selectedNetwork) {
      return 'Select a data network.';
    }
    if (!activePlan || !activePlan.plan_code) {
      return 'Select a data plan.';
    }
    if (cleanPhone.length !== 11) {
      return 'Enter a valid 11-digit phone number.';
    }
    if (planAmount <= 0) {
      return 'Invalid data plan price.';
    }
    if (planAmount > balance) {
      return 'Insufficient wallet balance for this data bundle.';
    }
    return null;
  };
  const handleDataPurchase = async (): Promise<void> => {
    const validationError = validateForm();
    if (validationError) {
      Alert.alert('Check Details', validationError);
      return;
    }

    if (!activePlan) return;

    setSubmitting(true);
    try {
      const response = await fetch(`${apiBaseUrl}/purchase_data.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: Number(userId),
          network: selectedNetwork,
          mobile_number: cleanPhone,
          plan_code: activePlan.plan_code,
          amount: planAmount,
          plan_label: activePlan.label || String(activePlan.plan_code),
        }),
      });

      const text = await response.text();
      const result = JSON.parse(text);

      if (!response.ok || result?.success === false) {
        throw new Error(result?.error || result?.message || 'Data bundle purchase failed.');
      }

      const updatedBalance =
        typeof result?.new_balance === 'number'
          ? result.new_balance
          : typeof result?.balance === 'number'
          ? result.balance
          : Math.max(0, balance - planAmount);

      setBalance(updatedBalance);

      const txRecord: TransactionReceipt = result?.transaction || {
        id: Date.now().toString(),
        reference: String(result?.reference || Date.now()),
        service: `${selectedNetwork.toUpperCase()} Data (${activePlan.label || activePlan.plan_code})`,
        recipient: cleanPhone,
        amount: planAmount,
        initial_balance: balance,
        final_balance: updatedBalance,
        status: 'success',
        created_at: new Date().toISOString(),
      };

      setLastReceipt(txRecord);

      Alert.alert(
        'Data Sent',
        `${activePlan.label || activePlan.plan_code} sent to ${txRecord.recipient}`
      );
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to process data purchase right now.';
      Alert.alert('Purchase Failed', message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleBackToHome = () => router.replace('/(tabs)/home');


  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <Text style={styles.title}>Data Bundle Top-Up</Text>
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

          {/* Data Network */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Data Network</Text>
            {loadingNetworks ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color="#2563eb" />
                <Text style={styles.helperText}>Loading networks...</Text>
              </View>
            ) : networks.length === 0 ? (
              <Text style={styles.helperText}>No networks found.</Text>
            ) : (
              <View style={styles.networkGrid}>
                {networks.map((net) => {
                  const id = String(net.identifier);
                  const isActive = selectedNetwork === id;
                  const accent = getAccentByIdentifier(id);
                  return (
                    <TouchableOpacity
                      key={id}
                      activeOpacity={0.75}
                      onPress={() => setSelectedNetwork(id)}
                      style={[
                        styles.networkButton,
                        {
                          borderColor: isActive ? accent : '#cbd5e1',
                          backgroundColor: isActive ? accent : '#ffffff',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.networkButtonText,
                          { color: isActive ? '#ffffff' : '#0f172a' },
                        ]}
                      >
                        {net.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>

          {/* Select Data Plan */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Select Data Plan</Text>
            {loadingPlans ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color="#2563eb" />
                <Text style={styles.helperText}>Loading data plans...</Text>
              </View>
            ) : plans.length === 0 ? (
              <Text style={styles.helperText}>
                No data plans available for this network.
              </Text>
            ) : (
              <View style={styles.plansGrid}>
                {plans.map((plan, idx) => {
                  const codeStr = String(plan.plan_code);
                  const isSelected = codeStr === selectedPlanCode;
                  return (
                    <TouchableOpacity
                      key={`plan-${codeStr}-${String(plan.amount)}-${idx}`}
                      activeOpacity={0.75}
                      onPress={() => setSelectedPlanCode(codeStr)}
                      style={[
                        styles.planCard,
                        {
                          borderColor: isSelected ? '#2563eb' : '#cbd5e1',
                          backgroundColor: isSelected ? '#eff6ff' : '#ffffff',
                        },
                      ]}
                    >
                      <Text style={styles.planLabel} numberOfLines={2}>
                        {plan.label || codeStr}
                      </Text>
                      <Text style={styles.planPrice}>
                        {formatNaira(plan.amount)}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>

          {/* Phone Number */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Phone Number (11 digits)</Text>
            <TextInput
              style={styles.input}
              keyboardType="number-pad"
              maxLength={11}
              placeholder="08144216361"
              placeholderTextColor="#94a3b8"
              value={phone}
              onChangeText={(text: string) => setPhone(text.replace(/\D/g, ''))}
            />
          </View>

          {/* Submit */}
          <TouchableOpacity
            activeOpacity={0.8}
            disabled={submitting || !activePlan}
            onPress={handleDataPurchase}
            style={[
              styles.submitButton,
              (submitting || !activePlan) && styles.submitButtonDisabled,
            ]}
          >
            <Text style={styles.submitButtonText}>
              {submitting
                ? 'Processing Data...'
                : `Buy Data${activePlan ? ` (${formatNaira(planAmount)})` : ''}`}
            </Text>
          </TouchableOpacity>

          {/* Receipt */}
          {lastReceipt && (
            <View style={styles.receiptBox}>
              <View style={styles.receiptLine}>
                <Text style={styles.receiptBold}>Service</Text>
                <Text style={styles.receiptValue}>{lastReceipt.service}</Text>
              </View>
              <View style={styles.receiptLine}>
                <Text style={styles.receiptBold}>Recipient</Text>
                <Text style={styles.receiptValue}>{lastReceipt.recipient}</Text>
              </View>
              <View style={styles.receiptLine}>
                <Text style={styles.receiptBold}>Amount</Text>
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
    paddingTop:40,
    gap: 10,
  },
  card: {
    backgroundColor: '#ffffff',
    // borderWidth: 1,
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
    // color: '#0f172a',
    color:"#2563eb"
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
  networkGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  networkButton: {
    width: '48%',
    padding: 10,
    borderRadius: 4,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  networkButtonText: {
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  plansGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  planCard: {
    width: '48%',
    padding: 10,
    borderRadius: 4,
    borderWidth: 1,
    gap: 3,
  },
  planLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
  },
  planPrice: {
    fontSize: 11,
    fontWeight: '700',
    color: '#16a34a',
  },
  input: {
    width: '100%',
    padding: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 4,
    fontSize: 13,
    color: '#0f172a',
    backgroundColor: '#ffffff',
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