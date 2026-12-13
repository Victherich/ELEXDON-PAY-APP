
import React, { useState } from "react";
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
  Alert,
} from "react-native";

type ContactFormData = {
  name: string;
  email: string;
  phone: string;
  message: string;
};

export default function ContactUs() {
  const [formData, setFormData] = useState<ContactFormData>({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (
    name: keyof ContactFormData,
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async () => {
    const name = formData.name.trim();
    const email = formData.email.trim();
    const phone = formData.phone.trim();
    const message = formData.message.trim();

    if (!name || !email || !phone || !message) {
      Alert.alert(
        "Missing Information",
        "Please fill in all required fields."
      );
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      Alert.alert(
        "Invalid Email",
        "Please enter a valid email address."
      );
      return;
    }

    if (loading) return;

    const payload = {
      name,
      email,
      phone,
      message,
      recipientEmail:
        "victherich@gmail.com",
      websiteName: "App Proxy test",
    };

    try {
      setLoading(true);

      const response = await fetch(
        "https://backend-mailer-1.vercel.app/api/contact",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        Alert.alert(
          "Message Failed",
          data.error ||
            "Your message could not be sent. Please try again."
        );
        return;
      }

      Alert.alert(
        "Success",
        "Your message has been sent successfully. We shall get back to you soon!"
      );

      setFormData({
        name: "",
        email: "",
        phone: "",
        message: "",
      });
    } catch (error) {
      console.error("Contact form error:", error);

      Alert.alert(
        "Network Error",
        "Network error, please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.formContainer}>
          <Text style={styles.title}>Contact Us</Text>

          <TextInput
            style={styles.input}
            placeholder="Your Name"
            placeholderTextColor="#888"
            value={formData.name}
            onChangeText={(value) =>
              handleChange("name", value)
            }
            autoCapitalize="words"
            returnKeyType="next"
          />

          <TextInput
            style={styles.input}
            placeholder="Your Email"
            placeholderTextColor="#888"
            value={formData.email}
            onChangeText={(value) =>
              handleChange("email", value)
            }
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="next"
          />

          <TextInput
            style={styles.input}
            placeholder="Your Phone"
            placeholderTextColor="#888"
            value={formData.phone}
            onChangeText={(value) =>
              handleChange("phone", value)
            }
            keyboardType="phone-pad"
            returnKeyType="next"
          />

          <TextInput
            style={styles.textArea}
            placeholder="Your Message"
            placeholderTextColor="#888"
            value={formData.message}
            onChangeText={(value) =>
              handleChange("message", value)
            }
            multiline
            textAlignVertical="top"
          />

          <TouchableOpacity
            style={[
              styles.submitButton,
              loading && styles.disabledButton,
            ]}
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator
                  color="#FFFFFF"
                  size="small"
                />

                <Text style={styles.buttonText}>
                  Sending...
                </Text>
              </View>
            ) : (
              <Text style={styles.buttonText}>
                Send Message
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 20,
    paddingTop:40
  },

  formContainer: {
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
  },

  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#0CC1E0",
    textAlign: "center",
    marginBottom: 25,
  },

  input: {
    width: "100%",
    height: 52,
    paddingHorizontal: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#CCCCCC",
    borderRadius: 6,
    fontSize: 16,
    color: "#222222",
    backgroundColor: "#FFFFFF",
  },

  textArea: {
    width: "100%",
    height: 130,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#CCCCCC",
    borderRadius: 6,
    fontSize: 16,
    color: "#222222",
    backgroundColor: "#FFFFFF",
  },

  submitButton: {
    width: "100%",
    height: 52,
    backgroundColor: "#0CC1E0",
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },

  disabledButton: {
    backgroundColor: "#999999",
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },

  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
});
