

// import { Stack, useRouter, useSegments } from 'expo-router';
// import { AppProvider, useApp } from '../context/AppContext';
// import { PaystackProvider } from 'react-native-paystack-webview';
// import { useEffect } from 'react';
// import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';

// function InitialLayout() {
//   const { userToken, isInitialized } = useApp();
//   const segments = useSegments();
//   const router = useRouter();

//   useEffect(() => {
//     // Wait until AsyncStorage finishes loading the stored token on app boot
//     if (!isInitialized) return;

//     const inAuthGroup = segments[0] === '(auth)';
//     const inTabsGroup = segments[0] === '(tabs)';

//     // Safely check if the user is on the root index screen
//     const isRootIndex =
//       segments.length === 0 || segments[0] === 'index';

//     // If user is logged in and sitting on the index or auth screen,
//     // push them straight to tabs
//     if (userToken && (isRootIndex || inAuthGroup)) {
//       router.replace('/(tabs)/home' as any);
//     }
//     // If user is NOT logged in and trying to access protected tab screens,
//     // send them to login
//     else if (!userToken && inTabsGroup) {
//       router.replace('/(auth)/login' as any);
//     }
//   }, [userToken, segments, isInitialized, router]);

//   // Show a clean loading spinner while checking storage persistence on startup
//   if (!isInitialized) {
//     return (
//       <View style={styles.loaderContainer}>
//         <ActivityIndicator size="large" color="#2563eb" />
//       </View>
//     );
//   }

//   return (
//     <Stack screenOptions={{ headerShown: false }}>
//       <Stack.Screen name="index" />
//       <Stack.Screen name="(auth)" />
//       <Stack.Screen name="(tabs)" />
//     </Stack>
//   );
// }

// export default function RootLayout() {
//   return (
//     <AppProvider>
//       <PaystackProvider
//         publicKey="pk_live_3626fe7772aaca28a10724ebb1f9727dfcc5d6cb"
//         currency="NGN"
//         debug={true}
//       >
//         <InitialLayout />

//         {/* <View>
// <Text>Root test</Text>
//         </View> */}
        
//       </PaystackProvider>
//     </AppProvider>
//   );
// }

// const styles = StyleSheet.create({
//   loaderContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: '#f8fafc',
//   },
// });



import { Stack, useRouter, useSegments } from 'expo-router';
import { AppProvider, useApp } from '../context/AppContext';
import { PaystackProvider } from 'react-native-paystack-webview';
import { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import ForceUpdateGate from '@/components/ForceUpdateGate';
import { UpdateProvider } from '@/context/UpdateContext';

function InitialLayout() {
  const { userToken, isInitialized } = useApp();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    // Wait until AsyncStorage finishes loading the stored token on app boot
    if (!isInitialized) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inTabsGroup = segments[0] === '(tabs)';

    // Safely check if the user is on the root index screen
    const isRootIndex =
      segments.length === 0 || segments[0] === 'index';

    // If user is logged in and sitting on the index or auth screen,
    // push them straight to tabs
    if (userToken && (isRootIndex || inAuthGroup)) {
      router.replace('/(tabs)/home' as any);
    }
    // If user is NOT logged in and trying to access protected tab screens,
    // send them to login
    else if (!userToken && inTabsGroup) {
      router.replace('/(auth)/login' as any);
    }
  }, [userToken, segments, isInitialized, router]);

  // Show a clean loading spinner while checking storage persistence on startup
  if (!isInitialized) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AppProvider>
      {/* <UpdateProvider> */}
      <ForceUpdateGate>
      <PaystackProvider
        publicKey="pk_live_3626fe7772aaca28a10724ebb1f9727dfcc5d6cb"
        currency="NGN"
        // channels={['card', 'bank', 'ussd', 'qr', 'mobile_money', 'bank_transfer']}
        defaultChannels={[
    'card',
    'bank',
    'bank_transfer',
    'ussd',
    'qr'
  ]}
        debug={true}
      >
        <SafeAreaProvider>
          <StatusBar style="dark" />
          <SafeAreaView style={styles.container} edges={['top']}>
            <InitialLayout />
          </SafeAreaView>
        </SafeAreaProvider>
      </PaystackProvider>
      </ForceUpdateGate>
      {/* </UpdateProvider> */}
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    // paddingTop: 20,
    paddingBottom: 50, // Adjust this value if you want to add some padding at the top
  },
  loaderContainer: {
    flex: 1,
    // paddingTop: 100,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
});