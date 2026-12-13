import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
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
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useApp } from '../context/AppContext';

export const CRYPTO_HANDOFF_KEY = 'peyflex_selected_crypto_asset';

export type CryptoActionSide = 'buy' | 'sell' | 'send' | 'receive';

export type CryptoNetworkItem = {
  id: string | number;
  name: string;
  fee?: string | number | null;
};

export type CryptoLimitRange = {
  min?: string | number | null;
  max?: string | number | null;
};

export type CryptoAssetDetail = {
  asset: string;
  name: string;
  logo?: string;
  buy_rate?: string | number | null;
  sell_rate?: string | number | null;
  can_buy?: boolean;
  can_sell?: boolean;
  can_send?: boolean;
  can_receive?: boolean;
  buy_limits_ngn?: CryptoLimitRange;
  sell_limits_ngn?: CryptoLimitRange;
  send_limits?: CryptoLimitRange;
  networks?: {
    send?: CryptoNetworkItem[];
    receive?: CryptoNetworkItem[];
  };
  [key: string]: any;
};

export type CryptoHandoffPayload = {
  action?: CryptoActionSide;
  quote_valid_seconds: number;
  asset_data: CryptoAssetDetail;
  fetched_at: number;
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

type PeyflexCryptoMarketsProps = {
  onSelectAction?: (payload: CryptoHandoffPayload) => void;
};

const formatNairaRate = (value: unknown): string => {
  if (value === null || value === undefined || value === '') return 'N/A';
  const num = Number(value);
  if (!Number.isFinite(num)) return 'N/A';
  return `₦${num.toLocaleString('en-NG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const formatLimitRange = (limitsObj?: CryptoLimitRange | null): string => {
  if (!limitsObj || (!limitsObj.min && !limitsObj.max)) return 'No fixed limit';
  const minText = limitsObj.min ? formatNairaRate(limitsObj.min) : 'Any';
  const maxText = limitsObj.max ? formatNairaRate(limitsObj.max) : 'Any';
  return `${minText} – ${maxText}`;
};

export default function PeyflexCryptoMarketsScreen({
  onSelectAction,
}: PeyflexCryptoMarketsProps) {
  const router = useRouter();
  const { api_url } = useApp();

  const normalizedBase = api_url ? String(api_url).replace(/\/+$/, '') : '';
  const apiBaseUrl = normalizedBase ? `${normalizedBase}/peyflex` : '';

  const [assets, setAssets] = useState<CryptoAssetDetail[]>([]);
  const [quoteValidSeconds, setQuoteValidSeconds] = useState<number>(45);
  const [loadingList, setLoadingList] = useState<boolean>(false);
  const [search, setSearch] = useState<string>('');

  const [selectedAssetCode, setSelectedAssetCode] = useState<string>('');
  const [selectedAssetDetail, setSelectedAssetDetail] = useState<CryptoAssetDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState<boolean>(false);

  const [appModal, setAppModal] = useState<AppModalState>({
    visible: false,
    title: '',
    message: '',
    icon: 'information-circle-outline',
    iconColor: '#2563eb',
    buttons: [{ text: 'OK', variant: 'primary' }],
  });

  const showModal = useCallback(
    (
      title: string,
      message: string,
      buttons: AppModalButton[] = [{ text: 'OK', variant: 'primary' }],
      icon: keyof typeof Ionicons.glyphMap = 'information-circle-outline',
      iconColor = '#2563eb',
    ) => {
      setAppModal({ visible: true, title, message, buttons, icon, iconColor });
    },
    [],
  );

  const closeModal = () => setAppModal((current) => ({ ...current, visible: false }));

  const handleModalButton = async (button: AppModalButton) => {
    closeModal();
    if (button.onPress) {
      await button.onPress();
    }
  };

  // 1b: Fetch single asset + live network fees
  const loadSingleAssetDetail = useCallback(
    async (assetCode: string) => {
      if (!assetCode || !apiBaseUrl) return;
      setSelectedAssetCode(assetCode);
      setLoadingDetail(true);

      try {
        const res = await fetch(
          `${apiBaseUrl}/crypto_markets.php?asset=${encodeURIComponent(assetCode)}&_t=${Date.now()}`,
          {
            cache: 'no-store',
            headers: { 'Cache-Control': 'no-store' },
          },
        );

        let data: any;
        try {
          data = await res.json();
        } catch {
          throw new Error('The server returned an invalid response.');
        }

        if (!res.ok || !data?.success || !Array.isArray(data.assets) || data.assets.length === 0) {
          throw new Error(data?.error || 'Unable to fetch live network fees for asset.');
        }

        const detail: CryptoAssetDetail = data.assets[0];
        const validSecs = Number(data.quote_valid_seconds || quoteValidSeconds || 45);
        setQuoteValidSeconds(validSecs);
        setSelectedAssetDetail(detail);

        const handoffPayload: CryptoHandoffPayload = {
          quote_valid_seconds: validSecs,
          asset_data: detail,
          fetched_at: Date.now(),
        };
        await AsyncStorage.setItem(CRYPTO_HANDOFF_KEY, JSON.stringify(handoffPayload));
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Unable to fetch live network fees for asset.';
        showModal(
          'Asset Details Error',
          message,
          [{ text: 'OK', variant: 'primary' }],
          'close-circle-outline',
          '#dc2626',
        );
      } finally {
        setLoadingDetail(false);
      }
    },
    [apiBaseUrl, quoteValidSeconds, showModal],
  );

  // 1a: Fetch all markets
  const loadAllMarkets = useCallback(async () => {
    if (!apiBaseUrl) return;
    setLoadingList(true);
    try {
      const res = await fetch(`${apiBaseUrl}/crypto_markets.php?_t=${Date.now()}`, {
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-store' },
      });

      let data: any;
      try {
        data = await res.json();
      } catch {
        throw new Error('The server returned an invalid response.');
      }

      if (!res.ok || !data?.success) {
        throw new Error(data?.error || 'Failed to load crypto markets.');
      }

      const list: CryptoAssetDetail[] = Array.isArray(data.assets) ? data.assets : [];
      setAssets(list);
      setQuoteValidSeconds(Number(data.quote_valid_seconds || 45));

      if (list.length > 0) {
        const defaultCode = selectedAssetCode || list[0].asset;
        await loadSingleAssetDetail(defaultCode);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load crypto markets.';
      showModal(
        'Markets Load Failed',
        message,
        [{ text: 'OK', variant: 'primary' }],
        'close-circle-outline',
        '#dc2626',
      );
    } finally {
      setLoadingList(false);
    }
  }, [apiBaseUrl, loadSingleAssetDetail, selectedAssetCode, showModal]);

  useEffect(() => {
    void loadAllMarkets();
  }, [loadAllMarkets]);

  const handleProceedToAction = (actionSide: CryptoActionSide) => {
    if (!selectedAssetDetail) return;

    const handoffPayload: CryptoHandoffPayload = {
      action: actionSide,
      quote_valid_seconds: quoteValidSeconds,
      asset_data: selectedAssetDetail,
      fetched_at: Date.now(),
    };

    void AsyncStorage.setItem(CRYPTO_HANDOFF_KEY, JSON.stringify(handoffPayload));

    if (typeof onSelectAction === 'function') {
      onSelectAction(handoffPayload);
    }
  };

  const handleBackToHome = () => {
    router.replace('/(tabs)/home');
  };

  const filteredAssets = assets.filter((item) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      String(item.asset || '').toLowerCase().includes(q) ||
      String(item.name || '').toLowerCase().includes(q)
    );
  });

  const sendNetworks: CryptoNetworkItem[] = Array.isArray(selectedAssetDetail?.networks?.send)
    ? selectedAssetDetail.networks.send
    : [];

  const receiveNetworks: CryptoNetworkItem[] = Array.isArray(selectedAssetDetail?.networks?.receive)
    ? selectedAssetDetail.networks.receive
    : [];

  const sendLimits = selectedAssetDetail?.send_limits;
  const hasSendLimits = Boolean(sendLimits?.min || sendLimits?.max);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerBoundary}>
          <View style={styles.iconBox}>
            <Ionicons name="stats-chart-outline" size={16} color="#0f172a" />
          </View>
          <View style={styles.headerTextContainer}>
            <Text style={styles.mainTitle}>Crypto Markets (Step 1)</Text>
            <Text style={styles.subTitle}>Live NGN rates, limits, and network fees</Text>
          </View>
          <View style={styles.metaBadge}>
            <Text style={styles.metaBadgeText}>Quote: {quoteValidSeconds}s</Text>
          </View>
        </View>

        {/* 1A: ALL MARKETS */}
        <View style={styles.processingCard}>
          <View style={styles.stepRow}>
            <View style={styles.stepBadge}>
              <Text style={styles.stepBadgeText}>01</Text>
            </View>
            <Text style={styles.fieldLabel}>All Markets</Text>
            <Text style={styles.lengthIndicator}>{filteredAssets.length} assets</Text>
          </View>

          <View style={styles.toolbarRow}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search asset (e.g., USDT, BTC, ETH, SOL)..."
              placeholderTextColor="#94a3b8"
              value={search}
              onChangeText={(text) => setSearch(text)}
              editable={!loadingList}
              accessibilityLabel="Search crypto asset"
            />
            <TouchableOpacity
              style={[styles.refreshBtn, loadingList ? styles.btnDisabled : null]}
              activeOpacity={0.8}
              disabled={loadingList}
              onPress={() => void loadAllMarkets()}
            >
              {loadingList ? (
                <ActivityIndicator color="#ffffff" size="small" />
              ) : (
                <Text style={styles.refreshBtnText}>Refresh Markets</Text>
              )}
            </TouchableOpacity>
          </View>

          {loadingList && assets.length === 0 ? (
            <View style={styles.loadingInlineRow}>
              <ActivityIndicator size="small" color="#2563eb" />
              <Text style={styles.helperText}>Loading crypto markets...</Text>
            </View>
          ) : filteredAssets.length === 0 ? (
            <Text style={styles.helperText}>No matching crypto assets found.</Text>
          ) : (
            <View style={styles.assetList}>
              {filteredAssets.map((item) => {
                const isActive = selectedAssetCode === item.asset;
                return (
                  <TouchableOpacity
                    key={item.asset}
                    style={[styles.assetCard, isActive ? styles.assetCardActive : null]}
                    activeOpacity={0.8}
                    onPress={() => void loadSingleAssetDetail(item.asset)}
                  >
                    <View style={styles.assetTopRow}>
                      <View style={styles.assetIdentity}>
                        {item.logo ? (
                          <Image
                            source={{ uri: item.logo }}
                            style={styles.assetLogo}
                            resizeMode="contain"
                          />
                        ) : (
                          <View style={styles.assetLogoFallback}>
                            <Ionicons name="logo-bitcoin" size={14} color="#2563eb" />
                          </View>
                        )}
                        <Text style={styles.assetSymbol}>{item.name}</Text>
                      </View>
                      <Text style={styles.assetCodeText}>
                        {String(item.asset || '').toUpperCase()}
                      </Text>
                    </View>

                    <View style={styles.rateRow}>
                      <Text style={styles.rateLabel}>Buy Rate:</Text>
                      <Text style={styles.rateValue}>{formatNairaRate(item.buy_rate)}</Text>
                    </View>
                    <View style={styles.rateRow}>
                      <Text style={styles.rateLabel}>Sell Rate:</Text>
                      <Text style={styles.rateValue}>{formatNairaRate(item.sell_rate)}</Text>
                    </View>

                    <View style={styles.badgeRow}>
                      <View style={[styles.capBadge, item.can_buy ? styles.capBadgeEnabled : null]}>
                        <Text style={[styles.capBadgeText, item.can_buy ? styles.capBadgeTextEnabled : null]}>
                          BUY
                        </Text>
                      </View>
                      <View style={[styles.capBadge, item.can_sell ? styles.capBadgeEnabled : null]}>
                        <Text style={[styles.capBadgeText, item.can_sell ? styles.capBadgeTextEnabled : null]}>
                          SELL
                        </Text>
                      </View>
                      <View style={[styles.capBadge, item.can_send ? styles.capBadgeEnabled : null]}>
                        <Text style={[styles.capBadgeText, item.can_send ? styles.capBadgeTextEnabled : null]}>
                          SEND
                        </Text>
                      </View>
                      <View style={[styles.capBadge, item.can_receive ? styles.capBadgeEnabled : null]}>
                        <Text style={[styles.capBadgeText, item.can_receive ? styles.capBadgeTextEnabled : null]}>
                          RECEIVE
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>

        {/* 1B: SELECTED ASSET + LIVE NETWORK FEES & HANDOFF */}
        <View style={styles.processingCard}>
          <View style={styles.detailHeader}>
            <View style={styles.detailTitleWrap}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepBadgeText}>02</Text>
              </View>
              <Text style={styles.detailTitle}>
                {selectedAssetDetail
                  ? `${selectedAssetDetail.name} — Live Rates, Limits & Network Fees`
                  : 'Select an Asset Above'}
              </Text>
            </View>

            {selectedAssetCode ? (
              <TouchableOpacity
                style={[styles.refreshBtn, loadingDetail ? styles.btnDisabled : null]}
                activeOpacity={0.8}
                disabled={loadingDetail}
                onPress={() => void loadSingleAssetDetail(selectedAssetCode)}
              >
                {loadingDetail ? (
                  <ActivityIndicator color="#ffffff" size="small" />
                ) : (
                  <Text style={styles.refreshBtnText}>Refresh Fees</Text>
                )}
              </TouchableOpacity>
            ) : null}
          </View>

          {loadingDetail && !selectedAssetDetail ? (
            <View style={styles.loadingInlineRow}>
              <ActivityIndicator size="small" color="#2563eb" />
              <Text style={styles.helperText}>Loading live network fees...</Text>
            </View>
          ) : null}

          {selectedAssetDetail ? (
            <>
              <View style={styles.infoStack}>
                <View style={styles.infoBox}>
                  <Text style={styles.infoMuted}>Buy Rate (NGN)</Text>
                  <Text style={styles.infoStrong}>{formatNairaRate(selectedAssetDetail.buy_rate)}</Text>
                  <Text style={styles.infoSub}>
                    Limits: {formatLimitRange(selectedAssetDetail.buy_limits_ngn)}
                  </Text>
                </View>

                <View style={styles.infoBox}>
                  <Text style={styles.infoMuted}>Sell Rate (NGN)</Text>
                  <Text style={styles.infoStrong}>{formatNairaRate(selectedAssetDetail.sell_rate)}</Text>
                  <Text style={styles.infoSub}>
                    Limits: {formatLimitRange(selectedAssetDetail.sell_limits_ngn)}
                  </Text>
                </View>

                <View style={styles.infoBox}>
                  <Text style={styles.infoMuted}>Send Limits ({selectedAssetDetail.name})</Text>
                  <Text style={styles.infoStrong}>
                    {hasSendLimits
                      ? `${sendLimits?.min ?? '0'} – ${sendLimits?.max ?? '∞'}`
                      : 'Dynamic per network'}
                  </Text>
                  <Text style={styles.infoSub}>Quote TTL: {quoteValidSeconds} seconds</Text>
                </View>
              </View>

              <View style={styles.networkSection}>
                <Text style={styles.networkSectionTitle}>Send Networks & Live Fees</Text>
                <View style={styles.tableWrap}>
                  <View style={styles.tableHeaderRow}>
                    <Text style={[styles.tableHeaderCell, styles.colId]}>Network ID</Text>
                    <Text style={[styles.tableHeaderCell, styles.colName]}>Network Name</Text>
                    <Text style={[styles.tableHeaderCell, styles.colFee]}>
                      Live Send Fee ({selectedAssetDetail.name})
                    </Text>
                  </View>

                  {sendNetworks.length === 0 ? (
                    <View style={styles.tableRow}>
                      <Text style={styles.tableEmptyText}>No outbound send networks listed.</Text>
                    </View>
                  ) : (
                    sendNetworks.map((net) => (
                      <View key={String(net.id)} style={styles.tableRow}>
                        <Text style={[styles.tableCell, styles.colId]}>{String(net.id)}</Text>
                        <Text style={[styles.tableCell, styles.colName]}>{net.name}</Text>
                        <Text style={[styles.tableCell, styles.colFee]}>
                          {net.fee !== null && net.fee !== undefined && net.fee !== ''
                            ? `${net.fee} ${selectedAssetDetail.name}`
                            : 'Calculated at quote'}
                        </Text>
                      </View>
                    ))
                  )}
                </View>
              </View>

              <View style={styles.networkSection}>
                <Text style={styles.networkSectionTitle}>Supported Receive (Deposit) Networks</Text>
                <View style={styles.tableWrap}>
                  <View style={styles.tableHeaderRow}>
                    <Text style={[styles.tableHeaderCell, styles.colId]}>Network ID</Text>
                    <Text style={[styles.tableHeaderCell, styles.colNameFull]}>Network Name</Text>
                  </View>

                  {receiveNetworks.length === 0 ? (
                    <View style={styles.tableRow}>
                      <Text style={styles.tableEmptyText}>No receive networks listed.</Text>
                    </View>
                  ) : (
                    receiveNetworks.map((net) => (
                      <View key={String(net.id)} style={styles.tableRow}>
                        <Text style={[styles.tableCell, styles.colId]}>{String(net.id)}</Text>
                        <Text style={[styles.tableCell, styles.colNameFull]}>{net.name}</Text>
                      </View>
                    ))
                  )}
                </View>
              </View>

              <View style={styles.actionGrid}>
                <TouchableOpacity
                  style={[
                    styles.actionBtn,
                    styles.actionBuy,
                    !selectedAssetDetail.can_buy || loadingDetail ? styles.actionDisabled : null,
                  ]}
                  activeOpacity={0.8}
                  disabled={!selectedAssetDetail.can_buy || loadingDetail}
                  onPress={() => handleProceedToAction('buy')}
                >
                  <Text
                    style={[
                      styles.actionBtnText,
                      !selectedAssetDetail.can_buy || loadingDetail ? styles.actionDisabledText : null,
                    ]}
                  >
                    Buy {selectedAssetDetail.name}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.actionBtn,
                    styles.actionSell,
                    !selectedAssetDetail.can_sell || loadingDetail ? styles.actionDisabled : null,
                  ]}
                  activeOpacity={0.8}
                  disabled={!selectedAssetDetail.can_sell || loadingDetail}
                  onPress={() => handleProceedToAction('sell')}
                >
                  <Text
                    style={[
                      styles.actionBtnText,
                      !selectedAssetDetail.can_sell || loadingDetail ? styles.actionDisabledText : null,
                    ]}
                  >
                    Sell {selectedAssetDetail.name}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.actionBtn,
                    styles.actionSend,
                    !selectedAssetDetail.can_send || loadingDetail ? styles.actionDisabled : null,
                  ]}
                  activeOpacity={0.8}
                  disabled={!selectedAssetDetail.can_send || loadingDetail}
                  onPress={() => handleProceedToAction('send')}
                >
                  <Text
                    style={[
                      styles.actionBtnText,
                      !selectedAssetDetail.can_send || loadingDetail ? styles.actionDisabledText : null,
                    ]}
                  >
                    Send {selectedAssetDetail.name}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.actionBtn,
                    styles.actionReceive,
                    !selectedAssetDetail.can_receive || loadingDetail ? styles.actionDisabled : null,
                  ]}
                  activeOpacity={0.8}
                  disabled={!selectedAssetDetail.can_receive || loadingDetail}
                  onPress={() => handleProceedToAction('receive')}
                >
                  <Text
                    style={[
                      styles.actionBtnText,
                      !selectedAssetDetail.can_receive || loadingDetail ? styles.actionDisabledText : null,
                    ]}
                  >
                    Receive {selectedAssetDetail.name}
                  </Text>
                </TouchableOpacity>
              </View>
            </>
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
  metaBadge: {
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  metaBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1d4ed8',
  },
  processingCard: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    padding: 10,
    gap: 10,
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
  lengthIndicator: {
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 'auto',
    color: '#64748b',
  },
  toolbarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    padding: 10,
    fontSize: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 6,
    backgroundColor: '#f8fafc',
    color: '#0f172a',
  },
  refreshBtn: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#0284c7',
    backgroundColor: '#0284c7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  refreshBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  btnDisabled: {
    backgroundColor: '#94a3b8',
    borderColor: '#94a3b8',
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
  assetList: {
    gap: 8,
  },
  assetCard: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 10,
    gap: 6,
  },
  assetCardActive: {
    borderColor: '#2563eb',
    backgroundColor: '#f0f9ff',
  },
  assetTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  assetIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  assetLogo: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
  },
  assetLogoFallback: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  assetSymbol: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0f172a',
  },
  assetCodeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748b',
  },
  rateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  rateLabel: {
    fontSize: 12,
    color: '#334155',
  },
  rateValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 2,
  },
  capBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: '#f1f5f9',
  },
  capBadgeEnabled: {
    backgroundColor: '#dcfce7',
  },
  capBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#94a3b8',
  },
  capBadgeTextEnabled: {
    color: '#166534',
  },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  detailTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  detailTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0f172a',
    flex: 1,
  },
  infoStack: {
    gap: 8,
  },
  infoBox: {
    padding: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 6,
    backgroundColor: '#f8fafc',
    gap: 3,
  },
  infoMuted: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '600',
  },
  infoStrong: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  infoSub: {
    fontSize: 11,
    color: '#475569',
  },
  networkSection: {
    gap: 6,
  },
  networkSectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  tableWrap: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 6,
    overflow: 'hidden',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  tableHeaderCell: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
  },
  tableRow: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  tableCell: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    fontSize: 11,
    color: '#0f172a',
  },
  tableEmptyText: {
    paddingVertical: 8,
    paddingHorizontal: 8,
    fontSize: 11,
    color: '#64748b',
  },
  colId: {
    width: '24%',
  },
  colName: {
    width: '36%',
  },
  colFee: {
    width: '40%',
  },
  colNameFull: {
    width: '76%',
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  actionBtn: {
    width: '48.8%',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBuy: {
    backgroundColor: '#16a34a',
  },
  actionSell: {
    backgroundColor: '#dc2626',
  },
  actionSend: {
    backgroundColor: '#2563eb',
  },
  actionReceive: {
    backgroundColor: '#0284c7',
  },
  actionDisabled: {
    backgroundColor: '#cbd5e1',
  },
  actionBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  actionDisabledText: {
    color: '#64748b',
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