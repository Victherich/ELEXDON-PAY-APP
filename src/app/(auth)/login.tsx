// import React, { useState } from 'react';
// import { StyleSheet, Text, View, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
// import { useRouter } from 'expo-router';
// import { LinearGradient } from 'expo-linear-gradient';

// export default function LoginScreen() {
//   const router = useRouter();
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');

//   const handleLogin = () => {
//     router.replace('/(tabs)/home');
//   };

//   return (
//     <KeyboardAvoidingView 
//       behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
//       style={styles.container}
//     >
//       <View style={styles.headerContainer}>
//         <Text style={styles.brandTitle}>Welcome Back</Text>
//         <Text style={styles.brandSubtitle}>Sign in to Elexdon Pay Connect</Text>
//       </View>

//       <View style={styles.formContainer}>
//         <View style={styles.inputGroup}>
//           <Text style={styles.label}>Email or Phone Number</Text>
//           <TextInput
//             style={styles.input}
//             placeholder="Enter your email or phone"
//             placeholderTextColor="#94a3b8"
//             value={email}
//             onChangeText={setEmail}
//             autoCapitalize="none"
//           />
//         </View>

//         <View style={styles.inputGroup}>
//           <Text style={styles.label}>Password</Text>
//           <TextInput
//             style={styles.input}
//             placeholder="Enter your password"
//             placeholderTextColor="#94a3b8"
//             secureTextEntry
//             value={password}
//             onChangeText={setPassword}
//           />
//         </View>

//         {/* 50% Blue to 50% Purple Gradient Button */}
//         <TouchableOpacity onPress={handleLogin} activeOpacity={0.85}>
//           <LinearGradient
//             colors={['#2563eb', '#7c3aed']}
//             start={{ x: 0, y: 0 }}
//             end={{ x: 1, y: 0 }}
//             style={styles.primaryButton}
//           >
//             <Text style={styles.primaryButtonText}>Sign In</Text>
//           </LinearGradient>
//         </TouchableOpacity>
//       </View>

//       <View style={styles.footerContainer}>
//         <Text style={styles.footerText}>Don't have an account? </Text>
//         <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
//           <Text style={styles.linkText}>Create Account</Text>
//         </TouchableOpacity>
//       </View>
//     </KeyboardAvoidingView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#f8fafc', // Crisp Light Mode Slate Tint
//     justifyContent: 'space-between',
//     padding: 24,
//     paddingTop: 80,
//     paddingBottom: 40,
//   },
//   headerContainer: {
//     marginTop: 20,
//   },
//   brandTitle: {
//     fontSize: 28,
//     fontWeight: '900',
//     color: '#0f172a',
//     marginBottom: 8,
//     letterSpacing: -0.5,
//   },
//   brandSubtitle: {
//     fontSize: 15,
//     color: '#64748b',
//     fontWeight: '500',
//   },
//   formContainer: {
//     width: '100%',
//     gap: 16,
//   },
//   inputGroup: {
//     gap: 6,
//   },
//   label: {
//     color: '#334155',
//     fontSize: 14,
//     fontWeight: '700',
//   },
//   input: {
//     backgroundColor: '#ffffff',
//     borderWidth: 1.5,
//     borderColor: '#cbd5e1',
//     borderRadius: 12,
//     padding: 16,
//     color: '#0f172a',
//     fontSize: 15,
//   },
//   primaryButton: {
//     paddingVertical: 16,
//     borderRadius: 12,
//     alignItems: 'center',
//     marginTop: 8,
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
//   footerContainer: {
//     flexDirection: 'row',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   footerText: {
//     color: '#64748b',
//     fontSize: 14,
//   },
//   linkText: {
//     color: '#2563eb',
//     fontSize: 14,
//     fontWeight: 'bold',
//   },
// });






import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  KeyboardAvoidingView, 
  Platform,
  ActivityIndicator,
  Modal,
  ScrollView 
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../../context/AppContext';
import { Ionicons } from '@expo/vector-icons';

export default function LoginScreen() {
  const router = useRouter();
  const { api_url, setUserToken, setUserInfo } = useApp();

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Custom Pop-up Modal States
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState<'success' | 'error'>('success');
  const [modalTitle, setModalTitle] = useState("");
  const [modalMessage, setModalMessage] = useState("");
  const [onModalClose, setOnModalClose] = useState<(() => void) | null>(null);

  const triggerPopup = (type: 'success' | 'error', title: string, message: string, action?: () => void) => {
    setModalType(type);
    setModalTitle(title);
    setModalMessage(message);
    setOnModalClose(() => action || null);
    setModalVisible(true);
  };

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleLogin = async () => {
    if (!formData.email || !formData.password) {
      triggerPopup('error', 'Missing Fields', 'Please enter both your email/phone and password.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${api_url}/user_login.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (result.success) {
        // Save token to global context if provided
        if (result.token && setUserToken) {
          setUserToken(result.token);
          setUserInfo(result.user);
        }

        triggerPopup(
          'success',
          'Welcome Back!',
          result.message || 'Authentication verified. Launching console...',
          () => router.replace('/(tabs)/home')
        );

        // Reset fields
        setFormData({ email: "", password: "" });
      } else {
        triggerPopup('error', 'Access Denied', result.error || result.message || 'Invalid credentials provided.');
      }
    } catch (error) {
      console.error("Login error:", error);
      triggerPopup('error', 'Connection Error', 'System pipeline gateway connection error. Please check your network.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        {/* Header */}
        <View style={styles.headerContainer}>
          <Text style={styles.brandTitle}>Welcome Back</Text>
          <Text style={styles.brandSubtitle}>Sign in to Elexdon Pay Connect</Text>
        </View>

        {/* Form Fields */}
        <View style={styles.formContainer}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email or Phone Number</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your email or phone"
              placeholderTextColor="#94a3b8"
              value={formData.email}
              onChangeText={(text) => updateField('email', text)}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.passwordWrapper}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Enter your password"
                placeholderTextColor="#94a3b8"
                secureTextEntry={!showPassword}
                value={formData.password}
                onChangeText={(text) => updateField('password', text)}
              />
              <TouchableOpacity 
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeButton}
              >
                <Text style={styles.eyeButtonText}>{showPassword ? "Hide" : "Show"}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* 50% Blue to 50% Purple Gradient Button */}
          <TouchableOpacity 
            onPress={handleLogin} 
            activeOpacity={0.85}
            disabled={loading}
          >
            <LinearGradient
              colors={['#2563eb', '#7c3aed']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.primaryButton}
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.primaryButtonText}>Sign In</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footerContainer}>
          <Text style={styles.footerText}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
            <Text style={styles.linkText}>Create Account</Text>
          </TouchableOpacity>
        </View>

          <View style={styles.footerContainer}>
          {/* <Text style={styles.footerText}>Don't have an account? </Text> */}
          <TouchableOpacity onPress={() => router.push('/(auth)/forgot-password')}>
            <Text style={styles.linkText}>Forgot Password</Text>
          </TouchableOpacity>
        </View>

        {/* <View>
  <TouchableOpacity onPress={() => router.push('/contact')}>
            <Text style={styles.linkText}>contact</Text>
          </TouchableOpacity>
        </View> */}

         <View style={styles.footerContainer}>
          {/* <Text style={styles.footerText}>Don't have an account? </Text> */}

        <View style={styles.footerContainer}>
  <TouchableOpacity 
    style={styles.backHomeButton} 
    onPress={() => router.push('/')}
    activeOpacity={0.7}
  >
    <Ionicons name="home-outline" size={18} color="#2563eb" />
    <Text style={styles.linkText}>Back to Home</Text>
  </TouchableOpacity>
</View>
        </View>

      </ScrollView>

      {/* CUSTOM POPUP MODAL (SWEETALERT STYLE) */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            
            <View style={[
              styles.modalIconWrap, 
              modalType === 'success' ? styles.successIconWrap : styles.errorIconWrap
            ]}>
              <Ionicons 
                name={modalType === 'success' ? "checkmark" : "alert"} 
                size={32} 
                color={modalType === 'success' ? "#16a34a" : "#dc2626"} 
              />
            </View>

            <Text style={styles.modalTitle}>{modalTitle}</Text>
            <Text style={styles.modalMessage}>{modalMessage}</Text>

            <TouchableOpacity 
              style={[
                styles.modalButton,
                modalType === 'success' ? styles.successButton : styles.errorButton
              ]}
              activeOpacity={0.8}
              onPress={() => {
                setModalVisible(false);
                if (onModalClose) {
                  onModalClose();
                }
              }}
            >
              <Text style={styles.modalButtonText}>OK</Text>
            </TouchableOpacity>

          </View>
        </View>
      </Modal>

    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    paddingTop: 40,
    paddingBottom: 40,
  },
  headerContainer: {
    marginTop: 20,
  },
  brandTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#0f172a',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  brandSubtitle: {
    fontSize: 15,
    color: '#64748b',
    fontWeight: '500',
  },
  formContainer: {
    marginTop: 80,
    width: '100%',
    gap: 16,
  },
  inputGroup: {
    gap: 6,
  },
  label: {
    color: '#334155',
    fontSize: 14,
    fontWeight: '700',
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    padding: 16,
    color: '#0f172a',
    fontSize: 15,
  },
  passwordWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    borderRadius: 12,
  },
  passwordInput: {
    flex: 1,
    padding: 16,
    color: '#0f172a',
    fontSize: 15,
  },
  eyeButton: {
    paddingHorizontal: 14,
    paddingVertical: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  eyeButtonText: {
    color: '#2563eb',
    fontWeight: '700',
    fontSize: 13,
  },
  primaryButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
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
  footerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  footerText: {
    color: '#64748b',
    fontSize: 14,
  },
  linkText: {
    color: '#2563eb',
    fontSize: 14,
    fontWeight: 'bold',
  },
  // Custom Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: '#ffffff',
    width: '100%',
    maxWidth: 340,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 10,
  },
  modalIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  successIconWrap: {
    backgroundColor: '#dcfce7',
  },
  errorIconWrap: {
    backgroundColor: '#fee2e2',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0f172a',
    textAlign: 'center',
    marginBottom: 8,
  },
  modalMessage: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  modalButton: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  successButton: {
    backgroundColor: '#2563eb',
  },
  errorButton: {
    backgroundColor: '#dc2626',
  },
  modalButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: 'bold',
  },
  backHomeButton: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 6,
},
// linkText: {
//   color: '#2563eb',
//   fontSize: 14,
//   fontWeight: 'bold',
// },
});