import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  AppState,
  Linking,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '@/context/AppContext';

// ======================================================
// CONFIG
// ======================================================
const PACKAGE_ID = 'com.elexdonpay.app';
// const PACKAGE_ID = 'com.maco.experts';

// Bump this (1 -> 2 -> 3 ...) in every release build.
const CURRENT_APP_VERSION = '1';

const CHECK_TIMEOUT_MS = 8000;
const SNOOZE_MS = 24 * 60 * 60 * 1000; // "Remind me later" = 24 hours
const SNOOZE_KEY = 'updateSnooze';

// Numeric compare: "3" > "2", "1.2.10" > "1.2.9"
const isNewer = (latest: string, current: string): boolean => {
  const a = latest.split('.').map((n) => parseInt(n, 10) || 0);
  const b = current.split('.').map((n) => parseInt(n, 10) || 0);
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) {
    const x = a[i] ?? 0;
    const y = b[i] ?? 0;
    if (x > y) return true;
    if (x < y) return false;
  }
  return false;
};

interface UpdateContextType {
  updateAvailable: boolean;
  latestVersion: string;
  currentVersion: string;
  checkForUpdate: () => Promise<void>;
  openStore: () => Promise<void>;
  remindLater: () => Promise<void>;
}

const UpdateContext = createContext<UpdateContextType | undefined>(undefined);

export const UpdateProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { api_url } = useApp();

  const [visible, setVisible] = useState(false);
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [latestVersion, setLatestVersion] = useState('');
  const [message, setMessage] = useState('');
  const [force, setForce] = useState(false);

  const check = "update contect testing...."

//   console.log("UpdateContext check:", check);

  const inFlight = useRef(false);

  const openStore = useCallback(async () => {
    try {
      await Linking.openURL(`market://details?id=${PACKAGE_ID}`);
    } catch {
      try {
        await Linking.openURL(
          `https://play.google.com/store/apps/details?id=${PACKAGE_ID}`
        );
      } catch (e) {
        console.log('Could not open Play Store:', e);
      }
    }
  }, []);

  const remindLater = useCallback(async () => {
    setVisible(false);
    try {
      await AsyncStorage.setItem(
        SNOOZE_KEY,
        JSON.stringify({
          version: latestVersion,
          until: Date.now() + SNOOZE_MS,
        })
      );
    } catch (e) {
      console.log('Failed to save snooze:', e);
    }
  }, [latestVersion]);

  const checkForUpdate = useCallback(async () => {
    if (Platform.OS !== 'android' || !api_url) return;
    if (inFlight.current) return;
    inFlight.current = true;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), CHECK_TIMEOUT_MS);

    try {
      const res = await fetch(`${api_url}/app_version.php?t=${Date.now()}`, {
        signal: controller.signal,
        headers: { 'Cache-Control': 'no-cache', Pragma: 'no-cache' },
      });

      const data = await res.json();
      console.log('[Update] server:', data, '| installed:', CURRENT_APP_VERSION);

      if (!res.ok || !data?.success || !data?.latestVersion) {
        throw new Error('Invalid app version response.');
      }

      const latest = String(data.latestVersion);
      setLatestVersion(latest);
      setMessage(String(data.message ?? ''));
      setForce(data.force === true || data.force === 1 || data.force === '1');

      if (!isNewer(latest, CURRENT_APP_VERSION)) {
        setUpdateAvailable(false);
        setVisible(false);
        return;
      }

      setUpdateAvailable(true);

      // Respect "Remind me later" (only for the same version, and not when forced)
      const isForced =
        data.force === true || data.force === 1 || data.force === '1';
      if (!isForced) {
        const raw = await AsyncStorage.getItem(SNOOZE_KEY);
        if (raw) {
          const snooze = JSON.parse(raw);
          if (snooze.version === latest && Date.now() < snooze.until) {
            return; // still snoozed
          }
        }
      }

      setVisible(true);
    } catch (error) {
      // Never block the user if the check fails
      console.log('[Update] check failed:', error);
    } finally {
      clearTimeout(timer);
      inFlight.current = false;
    }
  }, [api_url]);

  // Check on launch
  useEffect(() => {
    void checkForUpdate();
  }, [checkForUpdate]);

  // Check again when app returns to foreground
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') void checkForUpdate();
    });
    return () => sub.remove();
  }, [checkForUpdate]);

  return (
    <UpdateContext.Provider
      value={{
        updateAvailable,
        latestVersion,
        currentVersion: CURRENT_APP_VERSION,
        checkForUpdate,
        openStore,
        remindLater,
      }}
    >
      {children}

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => {
          // Android back button: dismiss only if the update is optional
          if (!force) void remindLater();
        }}
      >
        <View style={styles.overlay}>
          <View style={styles.card}>
            <View style={styles.iconWrap}>
              <Ionicons name="cloud-download-outline" size={40} color="#2563eb" />
            </View>

            <Text style={styles.title}>Update Available</Text>

            <Text style={styles.message}>
              {message ||
                'A new version of Elexdon Pay is available. Please update for the latest features and fixes.'}
            </Text>

            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.primaryBtn}
              onPress={() => void openStore()}
            >
              <Ionicons name="logo-google-playstore" size={20} color="#fff" />
              <Text style={styles.primaryText}>Update Now</Text>
            </TouchableOpacity>

            {!force && (
              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.secondaryBtn}
                onPress={() => void remindLater()}
              >
                <Text style={styles.secondaryText}>Remind Me Later</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>
    </UpdateContext.Provider>
  );
};

export const useUpdate = () => {
  const ctx = useContext(UpdateContext);
  if (!ctx) throw new Error('useUpdate must be used within an UpdateProvider');
  return ctx;
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
  },
  iconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0f172a',
    marginBottom: 8,
  },
  message: {
    fontSize: 14,
    lineHeight: 21,
    color: '#475569',
    textAlign: 'center',
    marginBottom: 20,
  },
  primaryBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#2563eb',
    paddingVertical: 14,
    borderRadius: 12,
  },
  primaryText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  secondaryBtn: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 8,
  },
  secondaryText: { color: '#64748b', fontSize: 15, fontWeight: '700' },
});