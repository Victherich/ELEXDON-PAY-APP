

// import React, { useCallback, useEffect, useRef, useState } from 'react';
// import {
//   ActivityIndicator,
//   AppState,
//   BackHandler,
//   Linking,
//   Platform,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
// } from 'react-native';
// import { Ionicons } from '@expo/vector-icons';
// import { useApp } from '@/context/AppContext';

// const PACKAGE_ID = 'com.elexdonpay.app';
// // const PACKAGE_ID = 'com.maco.experts';

// const CHECK_TIMEOUT_MS = 6000;
// const MAX_WAIT_FOR_API_MS = 8000;

// // ======================================================
// // CURRENT INSTALLED APP VERSION
// // Bump this (1 -> 2 -> 3 ...) in every release build,
// // and set the same number in your database AFTER the
// // build is live on the Play Store.
// // ======================================================
// const CURRENT_APP_VERSION = '1';

// type Status = 'checking' | 'ok' | 'required';

// // Numeric compare (works for "2" vs "1" and also "1.2.10" vs "1.2.9")
// const isNewer = (latest: string, current: string): boolean => {
//   const a = latest.split('.').map((n) => parseInt(n, 10) || 0);
//   const b = current.split('.').map((n) => parseInt(n, 10) || 0);
//   const len = Math.max(a.length, b.length);

//   for (let i = 0; i < len; i++) {
//     const x = a[i] ?? 0;
//     const y = b[i] ?? 0;
//     if (x > y) return true;
//     if (x < y) return false;
//   }
//   return false;
// };

// const openPlayStore = async () => {
//   try {
//     await Linking.openURL(`market://details?id=${PACKAGE_ID}`);
//   } catch {
//     try {
//       await Linking.openURL(
//         `https://play.google.com/store/apps/details?id=${PACKAGE_ID}`
//       );
//     } catch (e) {
//       console.log('Could not open Play Store:', e);
//     }
//   }
// };

// export default function ForceUpdateGate({
//   children,
// }: {
//   children: React.ReactNode;
// }) {
//   const { api_url } = useApp();

//   const [status, setStatus] = useState<Status>(
//     Platform.OS === 'android' ? 'checking' : 'ok'
//   );
//   const [message, setMessage] = useState('');

//   const mounted = useRef(true);
//   const inFlight = useRef(false);

//   useEffect(() => {
//     mounted.current = true;
//     return () => {
//       mounted.current = false;
//     };
//   }, []);

//   const checkVersion = useCallback(async () => {
//     if (Platform.OS !== 'android') return;

//     // Wait until api_url is available (safety timeout below)
//     if (!api_url) return;

//     // Prevent overlapping requests
//     if (inFlight.current) return;
//     inFlight.current = true;

//     const controller = new AbortController();
//     const timer = setTimeout(() => controller.abort(), CHECK_TIMEOUT_MS);

//     try {
//       const res = await fetch(`${api_url}/app_version.php?t=${Date.now()}`, {
//         method: 'GET',
//         signal: controller.signal,
//         headers: {
//           'Cache-Control': 'no-cache',
//           Pragma: 'no-cache',
//         },
//       });

//       if (!res.ok) throw new Error('Failed to fetch app version.');

//       const data = await res.json();

//       if (!data?.success || !data?.latestVersion) {
//         throw new Error('Invalid app version response.');
//       }

//       if (!mounted.current) return;

//       setMessage(String(data.message ?? ''));
//       setStatus(
//         isNewer(String(data.latestVersion), CURRENT_APP_VERSION)
//           ? 'required'
//           : 'ok'
//       );
//     } catch (error) {
//       console.log('Version check failed:', error);

//       // Don't lock users out if the server is unavailable.
//       if (mounted.current) {
//         setStatus((current) => (current === 'required' ? 'required' : 'ok'));
//       }
//     } finally {
//       clearTimeout(timer);
//       inFlight.current = false;
//     }
//   }, [api_url]);

//   // Check on launch / when api_url becomes available
//   useEffect(() => {
//     void checkVersion();
//   }, [checkVersion]);

//   // Safety net: if api_url never arrives, don't hang on the spinner
//   useEffect(() => {
//     if (Platform.OS !== 'android') return;
//     const t = setTimeout(() => {
//       setStatus((current) => (current === 'checking' ? 'ok' : current));
//     }, MAX_WAIT_FOR_API_MS);
//     return () => clearTimeout(t);
//   }, []);

//   // Re-check when app returns to foreground
//   useEffect(() => {
//     const sub = AppState.addEventListener('change', (state) => {
//       if (state === 'active') void checkVersion();
//     });
//     return () => sub.remove();
//   }, [checkVersion]);

//   // Block Android back button while update screen is showing
//   useEffect(() => {
//     if (status !== 'required') return;
//     const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
//     return () => sub.remove();
//   }, [status]);

//   if (status === 'checking') {
//     return (
//       <View style={styles.center}>
//         <ActivityIndicator size="large" color="#2563eb" />
//       </View>
//     );
//   }

//   if (status === 'required') {
//     return (
//       <View style={styles.screen}>
//         <View style={styles.card}>
//           <View style={styles.iconWrap}>
//             <Ionicons name="cloud-download-outline" size={40} color="#2563eb" />
//           </View>

//           <Text style={styles.title}>Update Required</Text>

//           <Text style={styles.message}>
//             {message ||
//               'A new version of Elexdon Pay is available. Please update the app to continue.'}
//           </Text>

//           <TouchableOpacity
//             activeOpacity={0.85}
//             style={styles.button}
//             onPress={() => void openPlayStore()}
//           >
//             <Ionicons name="logo-google-playstore" size={20} color="#ffffff" />
//             <Text style={styles.buttonText}>Update Now</Text>
//           </TouchableOpacity>
//         </View>
//       </View>
//     );
//   }

//   return <>{children}</>;
// }

// const styles = StyleSheet.create({
//   center: {
//     flex: 1,
//     alignItems: 'center',
//     justifyContent: 'center',
//     backgroundColor: '#f8fafc',
//   },
//   screen: {
//     flex: 1,
//     backgroundColor: '#f8fafc',
//     alignItems: 'center',
//     justifyContent: 'center',
//     padding: 24,
//   },
//   card: {
//     width: '100%',
//     maxWidth: 380,
//     backgroundColor: '#ffffff',
//     borderRadius: 20,
//     padding: 24,
//     alignItems: 'center',
//     borderWidth: 1,
//     borderColor: '#e2e8f0',
//     elevation: 4,
//   },
//   iconWrap: {
//     width: 80,
//     height: 80,
//     borderRadius: 40,
//     backgroundColor: '#eff6ff',
//     alignItems: 'center',
//     justifyContent: 'center',
//     marginBottom: 16,
//   },
//   title: {
//     fontSize: 22,
//     fontWeight: '900',
//     color: '#0f172a',
//     marginBottom: 8,
//   },
//   message: {
//     fontSize: 14,
//     lineHeight: 21,
//     color: '#475569',
//     textAlign: 'center',
//     marginBottom: 20,
//   },
//   button: {
//     width: '100%',
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     gap: 8,
//     backgroundColor: '#2563eb',
//     paddingVertical: 14,
//     borderRadius: 12,
//   },
//   buttonText: {
//     color: '#ffffff',
//     fontSize: 16,
//     fontWeight: '800',
//   },
// });





import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  BackHandler,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '@/context/AppContext';

const FALLBACK_PACKAGE = 'com.elexdonpay.app';
// const FALLBACK_PACKAGE = 'com.maco.experts';
const CHECK_TIMEOUT_MS = 6000;

// ======================================================
// CURRENT INSTALLED APP VERSION
// Update this value whenever you release a new app build.
// ======================================================

const CURRENT_APP_VERSION = '2';

type Status = 'checking' | 'ok' | 'required';

// Compare versions numerically: 1.2.10 > 1.2.9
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

// Open Google Play Store
const openPlayStore = async () => {
  const id = FALLBACK_PACKAGE;

  try {
    await Linking.openURL(`market://details?id=${id}`);
  } catch {
    await Linking.openURL(
      `https://play.google.com/store/apps/details?id=${id}`
    );
  }
};

export default function ForceUpdateGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const { api_url } = useApp();

  const [status, setStatus] = useState<Status>(
    Platform.OS === 'android' ? 'checking' : 'ok'
  );
  const [dismissed, setDismissed] = useState(false);

  const [message, setMessage] = useState('');
  const [latest, setLatest] = useState('');

  // Reset dismissal on mount so it reappears on next mount
  useEffect(() => {
    setDismissed(false);
  }, []);

  // ======================================================
  // CHECK APP VERSION
  // ======================================================

  const checkVersion = useCallback(async () => {
    if (Platform.OS !== 'android' || !api_url) {
      setStatus('ok');
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(
      () => controller.abort(),
      CHECK_TIMEOUT_MS
    );

    try {
      const res = await fetch(
        `${api_url}/app_version.php?t=${Date.now()}`,
        {
          method: 'GET',
          signal: controller.signal,
          headers: {
            'Cache-Control': 'no-cache',
            Pragma: 'no-cache',
          },
        }
      );

      if (!res.ok) {
        throw new Error('Failed to fetch app version.');
      }

      const data = await res.json();

      console.log('App Version Response:', data);

      if (!data?.success || !data?.latestVersion) {
        throw new Error('Invalid app version response.');
      }

      const latestVersion = String(data.latestVersion);

      // Store latest version and update message
      setLatest(latestVersion);
      setMessage(String(data.message ?? ''));

      // Compare backend latest version with hardcoded current version
      if (isNewer(latestVersion, CURRENT_APP_VERSION)) {
        setStatus('required');
      } else {
        setStatus('ok');
      }
    } catch (error) {
      console.log('Version check failed:', error);

      // Don't lock users out if the server is unavailable.
      setStatus((current) =>
        current === 'required' ? 'required' : 'ok'
      );
    } finally {
      clearTimeout(timer);
    }
  }, [api_url]);

  // Check on app launch
  useEffect(() => {
    void checkVersion();
  }, [checkVersion]);

  // Check again whenever the app returns to foreground
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void checkVersion();
      }
    });

    return () => sub.remove();
  }, [checkVersion]);

  const showPrompt = status === 'required' && !dismissed;

  // Block Android back button only while update screen is visible
  useEffect(() => {
    if (!showPrompt) return;

    const sub = BackHandler.addEventListener(
      'hardwareBackPress',
      () => true
    );

    return () => sub.remove();
  }, [showPrompt]);

  // ======================================================
  // LOADING SCREEN
  // ======================================================

  if (status === 'checking') {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  // ======================================================
  // UPDATE PROMPT SCREEN
  // ======================================================

  if (showPrompt) {
    return (
      <View style={styles.screen}>
        <View style={styles.card}>
          <View style={styles.iconWrap}>
            <Ionicons
              name="cloud-download-outline"
              size={40}
              color="#2563eb"
            />
          </View>

          <Text style={styles.title}>
            Update Available
          </Text>

          <Text style={styles.message}>
            {message ||
              'A new version of Elexdon Pay is available. Please update the app to continue.'}
          </Text>

          {/* <Text style={styles.version}>
            Latest version: {latest}
            {'\n'}
            Current version: {CURRENT_APP_VERSION}
          </Text> */}

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.button}
            onPress={() => {
              void openPlayStore();
            }}
          >
            <Ionicons
              name="logo-google-playstore"
              size={20}
              color="#ffffff"
            />

            <Text style={styles.buttonText}>
              Update Now
            </Text>
          </TouchableOpacity>

          {/* <TouchableOpacity
            activeOpacity={0.7}
            style={styles.secondaryButton}
            onPress={() => setDismissed(true)}
          >
            <Text style={styles.secondaryButtonText}>
              Remind Me Later
            </Text>
          </TouchableOpacity> */}
        </View>
      </View>
    );
  }

  // ======================================================
  // NORMAL APP
  // ======================================================

  return <>{children}</>;
}

// ======================================================
// STYLES
// ======================================================

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8fafc',
  },

  screen: {
    flex: 1,
    backgroundColor: '#f8fafc',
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
    borderWidth: 1,
    borderColor: '#e2e8f0',
    // elevation: 4,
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
    marginBottom: 12,
  },

  version: {
    fontSize: 12,
    lineHeight: 20,
    color: '#94a3b8',
    textAlign: 'center',
    marginBottom: 20,
  },

  button: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#2563eb',
    paddingVertical: 14,
    borderRadius: 12,
  },

  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
  },

  secondaryButton: {
    marginTop: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },

  secondaryButtonText: {
    color: '#64748b',
    fontSize: 14,
    fontWeight: '700',
  },
});