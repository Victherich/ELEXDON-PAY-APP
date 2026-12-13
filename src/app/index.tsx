



// import {
//   StyleSheet,
//   Text,
//   View,
//   TouchableOpacity,
//   Image,
// } from 'react-native';
// import { useRouter } from 'expo-router';
// import { LinearGradient } from 'expo-linear-gradient';
// import { Ionicons } from '@expo/vector-icons';

// export default function IndexScreen() {
//   const router = useRouter();

//   const services = [
//     'NIN SERVICES',
//     'BVN SERVICES',
//     'CAC SERVICES',
//     'WAEC/JAMB',
//     'AIRTIME',
//     'DATA',
//     'BILL PAYMENTS',
//   ];

//   return (
//     <View style={styles.container}>

//       {/* Main Header / Tagline */}
//       <View style={styles.headerContainer}>
//         <Image
//           source={require('../../assets/images/logo2.png')}
//           style={styles.logoImage}
//           resizeMode="contain"
//         />

//         <Text style={styles.brandTitle}>ELEXDON PAY</Text>
//         <Text style={styles.brandSubtitle}>CONNECT</Text>

//         <Text style={styles.tagline}>
//           Elexdon Pay Connect--One Platform, Fast and Reliable Endless Digital Services.
//         </Text>
//       </View>

// <br/>
//       {/* Services Section - Below Buttons */}
//       <View style={styles.servicesContainer}>

//         {/* <View style={styles.servicesHeadingContainer}>
//           <Ionicons
//             name="grid-outline"
//             size={16}
//             color="#7c3aed"
//           />

//           <Text style={styles.servicesHeading}>
//             OUR SERVICES
//           </Text>
//         </View> */}

//         <View style={styles.servicesGrid}>
//           {services.map((service, index) => (
//             <View key={index} style={styles.serviceItem}>
//               <View style={styles.serviceDot}>
//                 <Ionicons
//                   name="checkmark"
//                   size={10}
//                   color="#7c3aed"
//                 />
//               </View>

//               <Text style={styles.serviceText}>
//                 {service}
//               </Text>
//             </View>
//           ))}
//         </View>

//         <Text style={styles.servicesFooter}>
//           <Text style={styles.footerAccent}>Fast.</Text>
//           {' '}
//           <Text style={styles.footerAccent}>Reliable.</Text>
//           {' '}
//           Convenient digital solutions.
//         </Text>

//       </View>

//       <br/>
//       {/* Action Buttons */}
//       <View style={styles.buttonContainer}>
//         <TouchableOpacity
//           onPress={() => router.push('/(auth)/login')}
//           activeOpacity={0.85}
//         >
//           <LinearGradient
//             colors={['#2563eb', '#7c3aed']}
//             start={{ x: 0, y: 0 }}
//             end={{ x: 1, y: 0 }}
//             style={styles.primaryButton}
//           >
//             <Text style={styles.primaryButtonText}>
//               Sign In
//             </Text>
//           </LinearGradient>
//         </TouchableOpacity>

//         <TouchableOpacity
//           style={styles.secondaryButton}
//           onPress={() => router.push('/(auth)/register')}
//           activeOpacity={0.7}
//         >
//           <Text style={styles.secondaryButtonText}>
//             Create Account
//           </Text>
//         </TouchableOpacity>
//       </View>

//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#f8fafc',
//     justifyContent: 'space-around',
//     padding: 24,
//     paddingTop: 60,
//     paddingBottom: 40,
//   },

//   headerContainer: {
//     alignItems: 'center',
//     marginTop: 10,
//   },

//   logoImage: {
//     width: 100,
//     height: 100,
//     borderRadius: 8,
//   },

//   brandTitle: {
//     fontSize: 34,
//     fontWeight: '900',
//     color: '#0f172a',
//     letterSpacing: -0.5,
//   },

//   brandSubtitle: {
//     fontSize: 34,
//     fontWeight: '900',
//     color: '#7c3aed',
//     marginBottom: 16,
//     letterSpacing: -0.5,
//   },

//   tagline: {
//     fontSize: 15,
//     color: '#64748b',
//     textAlign: 'center',
//     paddingHorizontal: 20,
//     lineHeight: 22,
//     fontWeight: '500',
//   },

//   buttonContainer: {
//     width: '100%',
//     gap: 16,
//   },

//   primaryButton: {
//     paddingVertical: 16,
//     borderRadius: 12,
//     alignItems: 'center',
//     shadowColor: '#7c3aed',
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.25,
//     shadowRadius: 8,
//     elevation: 4,
//   },

//   primaryButtonText: {
//     color: '#ffffff',
//     fontSize: 16,
//     fontWeight: 'bold',
//   },

//   secondaryButton: {
//     backgroundColor: '#ffffff',
//     borderWidth: 1.5,
//     borderColor: '#cbd5e1',
//     paddingVertical: 16,
//     borderRadius: 12,
//     alignItems: 'center',
//   },

//   secondaryButtonText: {
//     color: '#2563eb',
//     fontSize: 16,
//     fontWeight: 'bold',
//   },

//   // SERVICES SECTION

//   servicesContainer: {
//     width: '100%',
//     backgroundColor: '#ffffff',
//     borderRadius: 18,
//     paddingVertical: 16,
//     paddingHorizontal: 14,
//     borderWidth: 1,
//     borderColor: '#e9e5ff',
//     shadowColor: '#64748b',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.04,
//     shadowRadius: 5,
//     elevation: 2,
//   },

//   servicesHeadingContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     gap: 8,
//     marginBottom: 15,
//   },

//   servicesHeading: {
//     fontSize: 12,
//     fontWeight: '900',
//     color: '#7c3aed',
//     letterSpacing: 2,
//   },

//   servicesGrid: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     justifyContent: 'center',
//     gap: 9,
//   },

//   serviceItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#f8fafc',
//     borderWidth: 1,
//     borderColor: '#f1f5f9',
//     borderRadius: 20,
//     paddingHorizontal: 10,
//     paddingVertical: 8,
//     gap: 6,
//   },

//   serviceDot: {
//     width: 16,
//     height: 16,
//     borderRadius: 8,
//     backgroundColor: '#ede9fe',
//     alignItems: 'center',
//     justifyContent: 'center',
//   },

//   serviceText: {
//     fontSize: 10,
//     fontWeight: '800',
//     color: '#475569',
//     letterSpacing: 0.3,
//   },

//   servicesFooter: {
//     fontSize: 10,
//     color: '#94a3b8',
//     textAlign: 'center',
//     marginTop: 15,
//     fontWeight: '600',
//   },

//   footerAccent: {
//     color: '#7c3aed',
//     fontWeight: '900',
//   },
// });




import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

export default function IndexScreen() {
  const router = useRouter();

  const services = [
    'NIN & BVN SERVICES',
    'CAC SERVICES',
    'WAEC & JAMB',
    'AIRTIME & DATA',
    'BILL PAYMENTS',
    'CRYPTO'
  ];

  return (
    <View style={styles.container}>

      {/* Main Header / Tagline */}
      <View style={styles.headerContainer}>
        <Image
          source={require('../../assets/images/logo2.png')}
          style={styles.logoImage}
          resizeMode="contain"
        />

        <Text style={styles.brandTitle}>ELEXDON PAY</Text>
        <Text style={styles.brandSubtitle}>CONNECT</Text>

        <Text style={styles.tagline}>
          Elexdon Pay Connect--One Platform, Fast and Reliable Endless Digital Services.
        </Text>
      </View>

      {/* Services Section - Below Buttons */}
      <View style={styles.servicesContainer}>

        <View style={styles.servicesGrid}>
          {services.map((service, index) => (
            <View key={index} style={styles.serviceItem}>
              <View style={styles.serviceDot}>
                <Ionicons
                  name="checkmark"
                  size={10}
                  color="#7c3aed"
                />
              </View>

              <Text style={styles.serviceText}>
                {service}
              </Text>
            </View>
          ))}
        </View>

        <Text style={styles.servicesFooter}>
          <Text style={styles.footerAccent}>Fast.</Text>
          {' '}
          <Text style={styles.footerAccent}>Reliable.</Text>
          {' '}
          Convenient digital solutions.
        </Text>

      </View>

      {/* Action Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          onPress={() => router.push('/(auth)/login')}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={['#2563eb', '#7c3aed']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.primaryButton}
          >
            <Text style={styles.primaryButtonText}>
              Sign In
            </Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => router.push('/(auth)/register')}
          activeOpacity={0.7}
        >
          <Text style={styles.secondaryButtonText}>
            Create Account
          </Text>
        </TouchableOpacity>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    justifyContent: 'space-around',
    padding: 24,
    paddingTop: 20,
    paddingBottom: 40,
  },

  headerContainer: {
    alignItems: 'center',
    marginTop: 10,
  },

  logoImage: {
    width: 100,
    height: 100,
    borderRadius: 8,
  },

  brandTitle: {
    fontSize: 34,
    fontWeight: '900',
    color: '#0f172a',
    letterSpacing: -0.5,
  },

  brandSubtitle: {
    fontSize: 34,
    fontWeight: '900',
    color: '#7c3aed',
    marginBottom: 16,
    letterSpacing: -0.5,
  },

  tagline: {
    fontSize: 15,
    color: '#64748b',
    textAlign: 'center',
    paddingHorizontal: 20,
    lineHeight: 22,
    fontWeight: '500',
  },

  buttonContainer: {
    width: '100%',
    gap: 16,
  },

  primaryButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },

  primaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },

  secondaryButton: {
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },

  secondaryButtonText: {
    color: '#2563eb',
    fontSize: 16,
    fontWeight: 'bold',
  },

  // SERVICES SECTION

  servicesContainer: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#e9e5ff',
    shadowColor: '#64748b',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 5,
    elevation: 2,
  },

  servicesHeadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 15,
  },

  servicesHeading: {
    fontSize: 12,
    fontWeight: '900',
    color: '#7c3aed',
    letterSpacing: 2,
  },

  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 9,
  },

  serviceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#f1f5f9',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 6,
  },

  serviceDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#ede9fe',
    alignItems: 'center',
    justifyContent: 'center',
  },

  serviceText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#475569',
    letterSpacing: 0.3,
  },

  servicesFooter: {
    fontSize: 10,
    color: '#94a3b8',
    textAlign: 'center',
    marginTop: 15,
    fontWeight: '600',
  },

  footerAccent: {
    color: '#7c3aed',
    fontWeight: '900',
  },
});