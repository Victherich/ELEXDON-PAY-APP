


// import React, { useState } from 'react';
// import { 
//   StyleSheet, 
//   Text, 
//   View, 
//   TextInput, 
//   TouchableOpacity, 
//   ScrollView, 
//   KeyboardAvoidingView, 
//   Platform,
//   ActivityIndicator,
//   Alert 
// } from 'react-native';
// import { useRouter } from 'expo-router';
// import { LinearGradient } from 'expo-linear-gradient';
// import { useApp } from '../../context/AppContext';

// export default function RegisterScreen() {
//   const router = useRouter();

//   const { api_url } = useApp();

//   const [formData, setFormData] = useState({
//     name: "",
//     email: "",
//     confirmEmail: "",
//     phone: "",
//     password: "",
//     confirmPassword: ""
//   });
  
//   const [loading, setLoading] = useState(false);
//   const [errorMessage, setErrorMessage] = useState("");
//   const [successMessage, setSuccessMessage] = useState("");
//   const [showPassword, setShowPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);

//   const updateField = (field: string, value: string) => {
//     setFormData(prev => ({ ...prev, [field]: value }));
//   };

//   const handleRegister = async () => {
//     setErrorMessage("");
//     setSuccessMessage("");

//     // Frontend validations
//     if (!formData.name || !formData.email || !formData.phone || !formData.password) {
//       setErrorMessage("Please fill in all required fields.");
//       return;
//     }
//     if (formData.email !== formData.confirmEmail) {
//       setErrorMessage("Email addresses do not match.");
//       return;
//     }
//     if (formData.password !== formData.confirmPassword) {
//       setErrorMessage("Passwords do not match.");
//       return;
//     }

//     setLoading(true);

//     try {
//       const response = await fetch(`${api_url}/user_signup.php`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify(formData),
//       });

//       const result = await response.json();

//       if (result.success) {
//         setSuccessMessage(result.message || "Account created successfully!");

//         // React Native equivalent of SweetAlert
//         Alert.alert("Success", "Account Created, Please Login", [
//           { 
//             text: "OK", 
//             onPress: () => router.replace('/(auth)/login') // Update to match your login route
//           }
//         ]);

//         // Reset form variables
//         setFormData({ name: "", email: "", confirmEmail: "", phone: "", password: "", confirmPassword: "" });
//       } else {
//         setErrorMessage(result.error || "An unexpected error occurred.");
//       }
//     } catch (error) {
//       setErrorMessage("Unable to bridge connectivity with authentication nodes.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <KeyboardAvoidingView 
//       behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
//       style={styles.container}
//     >
//       <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
//         {/* Header */}
//         <View style={styles.headerContainer}>
//           <Text style={styles.brandTitle}>Create Account</Text>
//           <Text style={styles.brandSubtitle}>Join Elexdon Pay Connect today</Text>
//         </View>

//         {/* Error / Success Banners */}
//         {errorMessage ? (
//           <View style={styles.errorBox}>
//             <Text style={styles.errorText}>⚠️ {errorMessage}</Text>
//           </View>
//         ) : null}

//         {successMessage ? (
//           <View style={styles.successBox}>
//             <Text style={styles.successText}>✅ {successMessage}</Text>
//           </View>
//         ) : null}

//         {/* Form Fields */}
//         <View style={styles.formContainer}>
          
//           <View style={styles.inputGroup}>
//             <Text style={styles.label}>Full Name</Text>
//             <TextInput
//               style={styles.input}
//               placeholder="Enter your full name"
//               placeholderTextColor="#94a3b8"
//               value={formData.name}
//               onChangeText={(text) => updateField('name', text)}
//             />
//           </View>

//           <View style={styles.inputGroup}>
//             <Text style={styles.label}>Email Address</Text>
//             <TextInput
//               style={styles.input}
//               placeholder="Enter your email"
//               placeholderTextColor="#94a3b8"
//               keyboardType="email-address"
//               autoCapitalize="none"
//               value={formData.email}
//               onChangeText={(text) => updateField('email', text)}
//             />
//           </View>

//           <View style={styles.inputGroup}>
//             <Text style={styles.label}>Confirm Email Address</Text>
//             <TextInput
//               style={styles.input}
//               placeholder="Re-enter your email"
//               placeholderTextColor="#94a3b8"
//               keyboardType="email-address"
//               autoCapitalize="none"
//               value={formData.confirmEmail}
//               onChangeText={(text) => updateField('confirmEmail', text)}
//             />
//           </View>

//           <View style={styles.inputGroup}>
//             <Text style={styles.label}>Phone Number</Text>
//             <TextInput
//               style={styles.input}
//               placeholder="Enter your phone number"
//               placeholderTextColor="#94a3b8"
//               keyboardType="phone-pad"
//               value={formData.phone}
//               onChangeText={(text) => updateField('phone', text)}
//             />
//           </View>

//           <View style={styles.inputGroup}>
//             <Text style={styles.label}>Password</Text>
//             <View style={styles.passwordWrapper}>
//               <TextInput
//                 style={styles.passwordInput}
//                 placeholder="Create a password"
//                 placeholderTextColor="#94a3b8"
//                 secureTextEntry={!showPassword}
//                 value={formData.password}
//                 onChangeText={(text) => updateField('password', text)}
//               />
//               <TouchableOpacity 
//                 onPress={() => setShowPassword(!showPassword)}
//                 style={styles.eyeButton}
//               >
//                 <Text style={styles.eyeButtonText}>{showPassword ? "Hide" : "Show"}</Text>
//               </TouchableOpacity>
//             </View>
//           </View>

//           <View style={styles.inputGroup}>
//             <Text style={styles.label}>Confirm Password</Text>
//             <View style={styles.passwordWrapper}>
//               <TextInput
//                 style={styles.passwordInput}
//                 placeholder="Confirm your password"
//                 placeholderTextColor="#94a3b8"
//                 secureTextEntry={!showConfirmPassword}
//                 value={formData.confirmPassword}
//                 onChangeText={(text) => updateField('confirmPassword', text)}
//               />
//               <TouchableOpacity 
//                 onPress={() => setShowConfirmPassword(!showConfirmPassword)}
//                 style={styles.eyeButton}
//               >
//                 <Text style={styles.eyeButtonText}>{showConfirmPassword ? "Hide" : "Show"}</Text>
//               </TouchableOpacity>
//             </View>
//           </View>

//           {/* Submit Button */}
//           <TouchableOpacity 
//             onPress={handleRegister} 
//             activeOpacity={0.85}
//             disabled={loading}
//             style={styles.buttonWrapper}
//           >
//             <LinearGradient
//               colors={['#2563eb', '#7c3aed']}
//               start={{ x: 0, y: 0 }}
//               end={{ x: 1, y: 0 }}
//               style={styles.primaryButton}
//             >
//               {loading ? (
//                 <ActivityIndicator color="#ffffff" />
//               ) : (
//                 <Text style={styles.primaryButtonText}>Create Account</Text>
//               )}
//             </LinearGradient>
//           </TouchableOpacity>

//         </View>

//         {/* Footer Navigation to Login */}
//         <View style={styles.footerContainer}>
//           <Text style={styles.footerText}>Already have an account? </Text>
//           <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
//             <Text style={styles.linkText}>Sign In</Text>
//           </TouchableOpacity>
//         </View>

//       </ScrollView>
//     </KeyboardAvoidingView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#f8fafc',
//   },
//   scrollContent: {
//     padding: 24,
//     paddingTop: 60,
//     paddingBottom: 40,
//     gap: 20,
//   },
//   headerContainer: {
//     marginTop: 10,
//   },
//   brandTitle: {
//     fontSize: 28,
//     fontWeight: '900',
//     color: '#0f172a',
//     marginBottom: 6,
//     letterSpacing: -0.5,
//   },
//   brandSubtitle: {
//     fontSize: 15,
//     color: '#64748b',
//     fontWeight: '500',
//   },
//   errorBox: {
//     backgroundColor: '#fee2e2',
//     borderWidth: 1,
//     borderColor: '#fca5a5',
//     padding: 12,
//     borderRadius: 8,
//   },
//   errorText: {
//     color: '#dc2626',
//     fontSize: 13,
//     fontWeight: '600',
//   },
//   successBox: {
//     backgroundColor: '#dcfce7',
//     borderWidth: 1,
//     borderColor: '#86efac',
//     padding: 12,
//     borderRadius: 8,
//   },
//   successText: {
//     color: '#16a34a',
//     fontSize: 13,
//     fontWeight: '600',
//   },
//   formContainer: {
//     width: '100%',
//     gap: 14,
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
//     padding: 14,
//     color: '#0f172a',
//     fontSize: 15,
//   },
//   passwordWrapper: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#ffffff',
//     borderWidth: 1.5,
//     borderColor: '#cbd5e1',
//     borderRadius: 12,
//   },
//   passwordInput: {
//     flex: 1,
//     padding: 14,
//     color: '#0f172a',
//     fontSize: 15,
//   },
//   eyeButton: {
//     paddingHorizontal: 14,
//     paddingVertical: 14,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   eyeButtonText: {
//     color: '#2563eb',
//     fontWeight: '700',
//     fontSize: 13,
//   },
//   buttonWrapper: {
//     marginTop: 8,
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
//   footerContainer: {
//     flexDirection: 'row',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginTop: 10,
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
  ScrollView, 
  KeyboardAvoidingView, 
  Platform,
  ActivityIndicator,
  Modal 
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../../context/AppContext';
import { Ionicons } from '@expo/vector-icons';

export default function RegisterScreen() {
  const router = useRouter();
  const { api_url } = useApp();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    confirmEmail: "",
    phone: "",
    password: "",
    confirmPassword: ""
  });
  
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Custom Pop-up Modal States
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState<'success' | 'error'>('success');
  const [modalTitle, setModalTitle] = useState("");
  const [modalMessage, setModalMessage] = useState("");
  const [onModalClose, setOnModalClose] = useState<(() => void) | null>(null);

  // Helper function to trigger custom pop-up alerts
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

  const handleRegister = async () => {
    // Frontend validations
    if (!formData.name || !formData.email || !formData.phone || !formData.password) {
      triggerPopup('error', 'Missing Information', 'Please fill in all required fields to proceed.');
      return;
    }
    if (formData.email !== formData.confirmEmail) {
      triggerPopup('error', 'Validation Error', 'Email addresses do not match.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      triggerPopup('error', 'Validation Error', 'Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${api_url}/user_signup.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (result.success) {
        // Trigger Custom Success Popup matching SweetAlert behavior
        triggerPopup(
          'success',
          'Account Created!',
          result.message || 'Your account has been created successfully. Please sign in.',
          () => router.replace('/(auth)/login')
        );

        // Reset form variables
        setFormData({ name: "", email: "", confirmEmail: "", phone: "", password: "", confirmPassword: "" });
      } else {
        const errorMsg = result.error || result.message || "Registration failed on server.";
        triggerPopup('error', 'Registration Failed', errorMsg);
      }
    } catch (error) {
      triggerPopup('error', 'Connection Error', 'Unable to connect to backend server. Check your connection or API URL.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Header */}
        <View style={styles.headerContainer}>
          <Text style={styles.brandTitle}>Create Account</Text>
          <Text style={styles.brandSubtitle}>Join Elexdon Pay Connect today</Text>
        </View>

        {/* Form Fields */}
        <View style={styles.formContainer}>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your full name"
              placeholderTextColor="#94a3b8"
              value={formData.name}
              onChangeText={(text) => updateField('name', text)}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              placeholderTextColor="#94a3b8"
              keyboardType="email-address"
              autoCapitalize="none"
              value={formData.email}
              onChangeText={(text) => updateField('email', text)}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Confirm Email Address</Text>
            <TextInput
              style={styles.input}
              placeholder="Re-enter your email"
              placeholderTextColor="#94a3b8"
              keyboardType="email-address"
              autoCapitalize="none"
              value={formData.confirmEmail}
              onChangeText={(text) => updateField('confirmEmail', text)}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your phone number"
              placeholderTextColor="#94a3b8"
              keyboardType="phone-pad"
              value={formData.phone}
              onChangeText={(text) => updateField('phone', text)}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.passwordWrapper}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Create a password"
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

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Confirm Password</Text>
            <View style={styles.passwordWrapper}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Confirm your password"
                placeholderTextColor="#94a3b8"
                secureTextEntry={!showConfirmPassword}
                value={formData.confirmPassword}
                onChangeText={(text) => updateField('confirmPassword', text)}
              />
              <TouchableOpacity 
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                style={styles.eyeButton}
              >
                <Text style={styles.eyeButtonText}>{showConfirmPassword ? "Hide" : "Show"}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Submit Button */}
          <TouchableOpacity 
            onPress={handleRegister} 
            activeOpacity={0.85}
            disabled={loading}
            style={styles.buttonWrapper}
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
                <Text style={styles.primaryButtonText}>Create Account</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>

        </View>

        {/* Footer Navigation to Login */}
        <View style={styles.footerContainer}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
            <Text style={styles.linkText}>Sign In</Text>
          </TouchableOpacity>
        </View>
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
            
            {/* Icon Header */}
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

            {/* Title & Message */}
            <Text style={styles.modalTitle}>{modalTitle}</Text>
            <Text style={styles.modalMessage}>{modalMessage}</Text>

            {/* Action Button */}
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
  scrollContent: {
    padding: 24,
    paddingTop: 60,
    paddingBottom: 40,
    gap: 20,
  },
  headerContainer: {
    marginTop: 10,
  },
  brandTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#0f172a',
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  brandSubtitle: {
    fontSize: 15,
    color: '#64748b',
    fontWeight: '500',
  },
  formContainer: {
    width: '100%',
    gap: 14,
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
    padding: 14,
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
    padding: 14,
    color: '#0f172a',
    fontSize: 15,
  },
  eyeButton: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  eyeButtonText: {
    color: '#2563eb',
    fontWeight: '700',
    fontSize: 13,
  },
  buttonWrapper: {
    marginTop: 8,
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
  footerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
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
});