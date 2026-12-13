// import React, { useContext, useMemo, useState } from "react";
// import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
// import * as DocumentPicker from "expo-document-picker";
// import { Ionicons } from "@expo/vector-icons";
// import { useApp } from "@/context/AppContext";
// import { useRouter } from "expo-router/build/hooks/useRouter";

// type RegistrationType = "business_name" | "company";
// type FormFields = {
//   proposedName1: string;
//   proposedName2: string;
//   natureOfBusiness: string;
//   proprietorName: string;
//   proprietorPhone: string;
//   proprietorEmail: string;
//   businessAddress: string;
// };
// type PickedPdf = { uri: string; name: string; mimeType: string; size?: number };

// const INITIAL_FIELDS: FormFields = {
//   proposedName1: "", proposedName2: "", natureOfBusiness: "", proprietorName: "",
//   proprietorPhone: "", proprietorEmail: "", businessAddress: "",
// };
// const PACKAGES: Record<RegistrationType, { title: string; description: string; priceId: string; time: string; requirements: string[] }> = {
//   business_name: {
//     title: "Business Name Registration",
//     description: "Ideal for sole proprietors, direct partnerships, and small business vendors.",
//     priceId: "19", time: "3-5 business days",
//     requirements: [
//       "Valid Means of Identification (NIN, Voter Card, International Passport or Driver License)",
//       "Passport Photograph with crisp background structural visibility",
//       "Signature of Proprietor signed clearly on plain white sheets paper",
//     ],
//   },
//   company: {
//     title: "Company Registration",
//     description: "Private Limited Liability Company (Ltd) offering explicit corporate shielding and shares allocations.",
//     priceId: "20", time: "5-7 business days",
//     requirements: [
//       "Valid Means of Identification for all Directors & Shareholders (NIN / International Passport)",
//       "Passport Photographs for all key designated corporate officers",
//       "Signatures of all Directors & Witnesses signed clearly on white background sheets",
//       "Statement of Share Capital & Allocation Distribution Structure breakdown note",
//     ],
//   },
// };

// export default function CacRegistrationPortalNative() {
//     const router = useRouter()
//   const { user, fetchUserProfileById, api_url, prices } = useApp();
//   const [selectedType, setSelectedType] = useState<RegistrationType | null>(null);
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [selectedFile, setSelectedFile] = useState<PickedPdf | null>(null);
//   const [formData, setFormData] = useState<FormFields>(INITIAL_FIELDS);

//   const priceMap = useMemo(() => {
//     const findPrice = (id: string) => prices?.find((p: any) => String(p.id) === id)?.price;
//     return { business_name: findPrice("19"), company: findPrice("20") };
//   }, [prices]);
//   const registrationOptions = useMemo(() => ({
//     business_name: { ...PACKAGES.business_name, price: priceMap.business_name },
//     company: { ...PACKAGES.company, price: priceMap.company },
//   }), [priceMap]);
//   const currentPackage = selectedType ? registrationOptions[selectedType] : null;
//   const formatPrice = (price: unknown) => Number(price ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
//   const updateField = (name: keyof FormFields, value: string) => setFormData(prev => ({ ...prev, [name]: value }));

//   const pickPdf = async () => {
//     try {
//       const result = await DocumentPicker.getDocumentAsync({
//         type: "application/pdf", copyToCacheDirectory: true, multiple: false,
//       });
//       if (result.canceled) return;
//       const asset = result.assets?.[0];
//       if (!asset) return;
//       if (asset.mimeType !== "application/pdf" && !asset.name.toLowerCase().endsWith(".pdf")) {
//         Alert.alert("Format Mismatch", "System rules configuration criteria only accepts single PDF files.");
//         setSelectedFile(null);
//         return;
//       }
//       if (asset.size != null && asset.size > 25 * 1024 * 1024) {
//         Alert.alert("File Too Large", "The PDF file must not exceed 25MB.");
//         setSelectedFile(null);
//         return;
//       }
//       setSelectedFile({ uri: asset.uri, name: asset.name || "merged_document.pdf", mimeType: asset.mimeType || "application/pdf", size: asset.size });
//     } catch {
//       Alert.alert("File Selection Error", "Unable to select the PDF document. Please try again.");
//     }
//   };

//   const submitApplication = async () => {
//     if (!selectedType || !currentPackage) return;
//     if (!selectedFile) {
//       Alert.alert("File Required", "Please merge and upload the required documentation attachments packet.", [{ text: "OK" }]);
//       return;
//     }
//     const price = Number(currentPackage.price ?? 0);
//     // The original wallet balance validation was commented out; intentionally retained as disabled behavior.
//     Alert.alert(
//       "Confirm Registration Request",
//       `Authorize payment of ₦${price.toLocaleString()} for your ${currentPackage.title}? This will be deducted from your wallet balance.`,
//       [
//         { text: "Cancel", style: "cancel" },
//         { text: "Pay & Submit Application", onPress: () => { void uploadApplication(); } },
//       ],
//     );
//   };

//   const uploadApplication = async () => {
//     if (!selectedType || !currentPackage || !selectedFile) return;
//     setIsSubmitting(true);
//     try {
//       const payload = new FormData();
//       payload.append("userId", String(user?.id ?? ""));
//       payload.append("registrationType", selectedType);
//       payload.append("amount", String(currentPackage.price ?? ""));
//       payload.append("merged_document", {
//         uri: selectedFile.uri,
//         name: selectedFile.name,
//         type: selectedFile.mimeType || "application/pdf",
//       } as any);
//       Object.keys(formData).forEach(key => {
//         payload.append(key, formData[key as keyof FormFields]);
//       });

//       const baseUrl = String(api_url ?? "").replace(/\/+$/, "");
//       const response = await fetch(`${baseUrl}/process_cac_registration.php`, { method: "POST", body: payload });
//       const data = await response.json();
//       if (data.success) {
//         Alert.alert("Application Received", "Your corporate filing and documentation package have been queued successfully.", [{ text: "OK" }]);
//         setSelectedType(null);
//         setSelectedFile(null);
//         setFormData(INITIAL_FIELDS);
//         fetchUserProfileById?.();
//       } else {
//         Alert.alert("Filing Registration Failed", data.error || "Server error processing request.");
//       }
//     } catch {
//       Alert.alert("System Exception", "Communication network pipeline upload tracking error.");
//     } finally {
//       setIsSubmitting(false);
//     }
//   };


//       const handleBackToHome = () => {
//   router.replace("/(tabs)/home");
// };

//   const renderField = (label: string, name: keyof FormFields, placeholder: string, keyboardType: "default" | "phone-pad" | "email-address" = "default", helper?: string) => (
//     <View style={styles.formGroup} key={name}>
//       <Text style={styles.label}>{label}</Text>
//       <TextInput
//         style={styles.input}
//         value={formData[name]}
//         onChangeText={value => updateField(name, value)}
//         placeholder={placeholder}
//         placeholderTextColor="#94a3b8"
//         keyboardType={keyboardType}
//         autoCapitalize={keyboardType === "email-address" ? "none" : "sentences"}
//         editable={!isSubmitting}
//       />
//       {!!helper && <Text style={styles.helpText}>{helper}</Text>}
//     </View>
//   );

//   if (!selectedType) {
//     return (
//       <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
//         <View style={styles.mainHeader}>
//           <Text style={styles.title}>CAC Registration</Text>
//           <Text style={styles.subtitle}>Register your legal entity structural profiles with the Corporate Affairs Commission</Text>
//         </View>
//         {(Object.keys(registrationOptions) as RegistrationType[]).map(type => {
//           const option = registrationOptions[type];
//           return (
//             <Pressable key={type} style={({ pressed }) => [styles.optionCard, pressed && styles.cardPressed]} onPress={() => setSelectedType(type)}>
//               <View>
//                 <Text style={styles.cardTitle}>{option.title}</Text>
//                 <Text style={styles.cardDescription}>{option.description}</Text>
//               </View>
//               <View style={styles.cardBottom}>
//                 <Text style={styles.priceTag}>₦{formatPrice(option.price)}</Text>
//                 <View style={styles.metaInfo}><Text style={styles.metaText}>Processing Window: {option.time}</Text></View>
//                 <View style={styles.chooseRow}><Text style={styles.chooseText}>Choose package</Text><Ionicons name="arrow-forward-circle" size={22} color="#2563eb" /></View>
//               </View>
//             </Pressable>
//           );
//         })}
//            <Pressable
//                                         onPress={handleBackToHome}
//                                         style={styles.backButton}
//                                       >
//                                         <Ionicons name="arrow-back" size={24} color="#0B1B48" />
//                                         <Text style={styles.backButtonText}>Back to Dashboard</Text>
//                                       </Pressable>
//       </ScrollView>
//     );
//   }

//   return (
//     <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
//       <ScrollView style={styles.page} contentContainerStyle={styles.pageContent} keyboardShouldPersistTaps="handled">
//         <View style={styles.formContainer}>
//           <View style={styles.formHeader}>
//             <View style={styles.headerTextContainer}>
//               <Text style={styles.formTitle}>{currentPackage?.title} Filing</Text>
//               <Text style={styles.costText}>Cost: ₦{formatPrice(currentPackage?.price)}</Text>
//             </View>
//             <Pressable style={styles.backButton} onPress={() => { setSelectedType(null); setSelectedFile(null); }} disabled={isSubmitting}>
//               <Text style={styles.backButtonText}>Change Type</Text>
//             </Pressable>
//           </View>

//           {renderField("Proposed Business Name Option 1 *", "proposedName1", "First Choice Name Preference")}
//           {renderField("Proposed Business Name Option 2 *", "proposedName2", "Alternative Name Preference if Option 1 is denied")}
//           {renderField("Core Business Scope/Nature *", "natureOfBusiness", "e.g., Software Development, Farming, Retail Logistics")}
//           {renderField("Primary Applicant/Proprietor Legal Name *", "proprietorName", "Full legal spelling name")}
//           {renderField("Contact Mobile Line Phone Number *", "proprietorPhone", "Active Phone Line", "phone-pad")}
//           {renderField("Contact Email Address *", "proprietorEmail", "To receive certificate updates", "email-address")}
//           {renderField("Principal Registered Office Place Address *", "businessAddress", "Physical business operation street address", "default", "Must be a verifiable address location context inside Nigeria boundaries.")}

//           <View style={styles.formGroup}>
//             <Text style={styles.label}>Required Package Attachments PDF File *</Text>
//             <View style={styles.instructionsBox}>
//               <Text style={styles.instructionsTitle}>Merge all the following documents into ONE single PDF file before uploading:</Text>
//               {currentPackage?.requirements.map((requirement, index) => (
//                 <View key={index} style={styles.requirementRow}>
//                   <Text style={styles.bullet}>•</Text><Text style={styles.requirementText}>{requirement}</Text>
//                 </View>
//               ))}
//             </View>
//             <Pressable style={styles.filePicker} onPress={pickPdf} disabled={isSubmitting}>
//               <Ionicons name="document-attach-outline" size={23} color="#2563eb" />
//               <Text style={styles.filePickerText}>{selectedFile ? "Change selected PDF" : "Select PDF document"}</Text>
//               <Ionicons name="folder-open-outline" size={20} color="#64748b" />
//             </Pressable>
//             {selectedFile && <View style={styles.selectedFileRow}><Ionicons name="document-text" size={18} color="#16a34a" /><Text style={styles.selectedFileName} numberOfLines={2}>{selectedFile.name}</Text><Pressable onPress={() => setSelectedFile(null)}><Ionicons name="close-circle" size={20} color="#dc2626" /></Pressable></View>}
//             <Text style={styles.helpText}>Accepts only standard .pdf documents file structures (Max size limit: 25MB).</Text>
//           </View>

//           <Pressable style={[styles.submitButton, isSubmitting && styles.submitDisabled]} onPress={submitApplication} disabled={isSubmitting}>
//             {isSubmitting ? <><ActivityIndicator color="#fff" /><Text style={styles.submitButtonText}>Uploading...</Text></> : <Text style={styles.submitButtonText}>Submit Secure Corporate Filing Order</Text>}
//           </Pressable>
//            <Pressable
//                                         onPress={handleBackToHome}
//                                         style={styles.backButton}
//                                       >
//                                         <Ionicons name="arrow-back" size={24} color="#0B1B48" />
//                                         <Text style={styles.backButtonText}>Back to Dashboard</Text>
//                                       </Pressable>
//         </View>
//       </ScrollView>
//     </KeyboardAvoidingView>
//   );
// }

// const styles = StyleSheet.create({
//   flex: { flex: 1 }, page: { flex: 1, backgroundColor: "#f8fafc" }, pageContent: { padding: 12, paddingBottom: 28, maxWidth: 820, width: "100%", alignSelf: "center" },
//   mainHeader: { alignItems: "center", marginBottom: 26, paddingHorizontal: 8 }, title: { fontSize: 28, color: "#0f172a", fontWeight: "800", textAlign: "center", marginBottom: 8 }, subtitle: { color: "#64748b", fontSize: 15, textAlign: "center", lineHeight: 22 },
//   optionCard: { backgroundColor: "#fff", borderWidth: 2, borderColor: "#e2e8f0", borderRadius: 16, padding: 24, marginBottom: 18, minHeight: 220, justifyContent: "space-between", elevation: 2 }, cardPressed: { borderColor: "#2563eb", opacity: 0.94 }, cardTitle: { marginBottom: 8, fontSize: 21, color: "#1e293b", fontWeight: "700" }, cardDescription: { marginBottom: 22, color: "#64748b", fontSize: 14.5, lineHeight: 21 }, cardBottom: { gap: 8 }, priceTag: { fontSize: 27, fontWeight: "800", color: "#2563eb", marginBottom: 3 }, metaInfo: { alignSelf: "flex-start", backgroundColor: "#f1f5f9", paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6 }, metaText: { fontSize: 12.5, color: "#475569", fontWeight: "500" }, chooseRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 8 }, chooseText: { color: "#2563eb", fontWeight: "700", fontSize: 14 },
//   formContainer: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#e2e8f0", borderRadius: 16, padding: 12, elevation: 2 }, formHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderBottomWidth: 1, borderBottomColor: "#e2e8f0", paddingBottom: 16, marginBottom: 22, gap: 8 }, headerTextContainer: { flex: 1 }, formTitle: { fontSize: 20, color: "#0f172a", fontWeight: "700", marginBottom: 4 }, costText: { fontSize: 14, color: "#2563eb", fontWeight: "700" }, backButton: { backgroundColor: "#f1f5f9", paddingVertical: 9, paddingHorizontal: 12, borderRadius: 8 }, backButtonText: { color: "#334155", fontWeight: "600", fontSize: 13 }, formGroup: { marginBottom: 18 }, label: { fontSize: 14, fontWeight: "600", color: "#374151", marginBottom: 7 }, input: { width: "100%", paddingVertical: 11, paddingHorizontal: 13, borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 8, color: "#0f172a", fontSize: 15, backgroundColor: "#fff" }, helpText: { display: "flex", fontSize: 12.5, color: "#64748b", marginTop: 5, lineHeight: 18 },
//   instructionsBox: { backgroundColor: "#f8fafc", borderWidth: 1, borderStyle: "dashed", borderColor: "#cbd5e1", padding: 13, borderRadius: 8, marginBottom: 12 }, instructionsTitle: { color: "#334155", fontSize: 13.5, fontWeight: "700", marginBottom: 8, lineHeight: 19 }, requirementRow: { flexDirection: "row", alignItems: "flex-start", marginBottom: 5 }, bullet: { color: "#475569", fontSize: 14, marginRight: 7, lineHeight: 20 }, requirementText: { flex: 1, fontSize: 13, color: "#475569", lineHeight: 20 }, filePicker: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 8, padding: 13, backgroundColor: "#fff" }, filePickerText: { color: "#2563eb", fontWeight: "600", flex: 1, marginHorizontal: 10 }, selectedFileRow: { flexDirection: "row", alignItems: "center", backgroundColor: "#f0fdf4", borderRadius: 8, padding: 10, marginTop: 8, gap: 8 }, selectedFileName: { color: "#166534", flex: 1, fontSize: 13 }, submitButton: { width: "100%", backgroundColor: "#2563eb", padding: 14, borderRadius: 8, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 9, marginTop: 8, minHeight: 50 }, submitDisabled: { backgroundColor: "#93c5fd" }, submitButtonText: { color: "#fff", fontWeight: "700", fontSize: 15, textAlign: "center" },
// backButton: {
//   flexDirection: "row",
//   alignItems: "center",
//   justifyContent: "center",
//   gap: 8,
//   paddingVertical: 10,
//   paddingHorizontal: 14,
//   borderRadius: 10,
//   backgroundColor: "#F1F5F9",
//   marginTop: 10,
// },

// backButtonText: {
//   fontSize: 15,
//   fontWeight: "600",
//   color: "#0B1B48",
//   textAlign: "center",
// }
// });




import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Modal,
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { Ionicons } from "@expo/vector-icons";
import { useApp } from "@/context/AppContext";
import { useRouter } from "expo-router/build/hooks/useRouter";



type RegistrationType = "business_name" | "company";

type FormFields = {
  proposedName1: string;
  proposedName2: string;
  natureOfBusiness: string;
  proprietorName: string;
  proprietorPhone: string;
  proprietorEmail: string;
  businessAddress: string;
};

type PickedPdf = {
  uri: string;
  name: string;
  mimeType: string;
  size?: number;
};

const INITIAL_FIELDS: FormFields = {
  proposedName1: "",
  proposedName2: "",
  natureOfBusiness: "",
  proprietorName: "",
  proprietorPhone: "",
  proprietorEmail: "",
  businessAddress: "",
};

const PACKAGES: Record<
  RegistrationType,
  {
    title: string;
    description: string;
    priceId: string;
    time: string;
    requirements: string[];
  }
> = {
  business_name: {
    title: "Business Name Registration",
    description:
      "Ideal for sole proprietors, direct partnerships, and small business vendors.",
    priceId: "19",
    time: "3-5 business days",
    requirements: [
      "Valid Means of Identification (NIN, Voter Card, International Passport or Driver License)",
      "Passport Photograph with crisp background structural visibility",
      "Signature of Proprietor signed clearly on plain white sheets paper",
    ],
  },

  company: {
    title: "Company Registration",
    description:
      "Private Limited Liability Company (Ltd) offering explicit corporate shielding and shares allocations.",
    priceId: "20",
    time: "5-7 business days",
    requirements: [
      "Valid Means of Identification for all Directors & Shareholders (NIN / International Passport)",
      "Passport Photographs for all key designated corporate officers",
      "Signatures of all Directors & Witnesses signed clearly on white background sheets",
      "Statement of Share Capital & Allocation Distribution Structure breakdown note",
    ],
  },
};

export default function CacRegistrationPortalNative() {
  const router = useRouter();

  const { user, fetchUserProfileById, api_url, prices } = useApp();

  const [selectedType, setSelectedType] =
    useState<RegistrationType | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [selectedFile, setSelectedFile] =
    useState<PickedPdf | null>(null);

  const [formData, setFormData] =
    useState<FormFields>(INITIAL_FIELDS);

  const [customAlert, setCustomAlert] = useState<{
    visible: boolean;
    title: string;
    message: string;
    type: "success" | "error" | "warning" | "info" | "confirm";
    buttons?: {
      label: string;
      style?: "primary" | "secondary" | "danger";
      onPress?: () => void;
    }[];
  }>({
    visible: false,
    title: "",
    message: "",
    type: "info",
  });

  const showCustomAlert = (
    title: string,
    message: string,
    type:
      | "success"
      | "error"
      | "warning"
      | "info"
      | "confirm" = "info",
    buttons?: {
      label: string;
      style?: "primary" | "secondary" | "danger";
      onPress?: () => void;
    }[]
  ) => {
    setCustomAlert({
      visible: true,
      title,
      message,
      type,
      buttons:
        buttons ??
        [
          {
            label: "OK",
            style: "primary",
            onPress: () =>{
              setCustomAlert((prev) => ({
                ...prev,
                visible: false,
              })); router.replace("/(tabs)/home")},
          },
        ],
    });
  };

  const closeCustomAlert = () =>
    setCustomAlert((prev) => ({
      ...prev,
      visible: false,
    }));

  const priceMap = useMemo(() => {
    const findPrice = (id: string) =>
      prices?.find((p: any) => String(p.id) === id)?.price;

    return {
      business_name: findPrice("19"),
      company: findPrice("20"),
    };
  }, [prices]);

  const registrationOptions = useMemo(
    () => ({
      business_name: {
        ...PACKAGES.business_name,
        price: priceMap.business_name,
      },
      company: {
        ...PACKAGES.company,
        price: priceMap.company,
      },
    }),
    [priceMap]
  );

  const currentPackage = selectedType
    ? registrationOptions[selectedType]
    : null;

  const formatPrice = (price: unknown) =>
    Number(price ?? 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const updateField = (
    name: keyof FormFields,
    value: string
  ) =>
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

  const pickPdf = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (result.canceled) return;

      const asset = result.assets?.[0];

      if (!asset) return;

      if (
        asset.mimeType !== "application/pdf" &&
        !asset.name.toLowerCase().endsWith(".pdf")
      ) {
        showCustomAlert(
          "Format Mismatch",
          "System rules configuration criteria only accepts single PDF files.",
          "error"
        );

        setSelectedFile(null);
        return;
      }

      if (
        asset.size != null &&
        asset.size > 25 * 1024 * 1024
      ) {
        showCustomAlert(
          "File Too Large",
          "The PDF file must not exceed 25MB.",
          "warning"
        );

        setSelectedFile(null);
        return;
      }

      setSelectedFile({
        uri: asset.uri,
        name: asset.name || "merged_document.pdf",
        mimeType: asset.mimeType || "application/pdf",
        size: asset.size,
      });
    } catch {
      showCustomAlert(
        "File Selection Error",
        "Unable to select the PDF document. Please try again.",
        "error"
      );
    }
  };

//   const submitApplication = async () => {
//     if (!selectedType || !currentPackage) return;

//     if (!selectedFile) {
//       showCustomAlert(
//         "File Required",
//         "Please merge and upload the required documentation attachments packet.",
//         "warning"
//       );

//       return;
//     }

//     const price = Number(currentPackage.price ?? 0);

//     // The original wallet balance validation was commented out;
//     // intentionally retained as disabled behavior.

//     showCustomAlert(
//       "Confirm Registration Request",
//       `Authorize payment of ₦${price.toLocaleString()} for your ${currentPackage.title}? This will be deducted from your wallet balance.`,
//       "confirm",
//       [
//         {
//           label: "Cancel",
//           style: "secondary",
//           onPress: closeCustomAlert,
//         },
//         {
//           label: "Pay & Submit Application",
//           style: "primary",
//           onPress: () => {
//             closeCustomAlert();
//             void uploadApplication();
//           },
//         },
//       ]
//     );
//   };

//   const uploadApplication = async () => {
//     if (!selectedType || !currentPackage || !selectedFile)
//       return;

//     setIsSubmitting(true);

//     try {
//       const payload = new FormData();

//       payload.append("userId", String(user?.id ?? ""));

//       payload.append("registrationType", selectedType);

//       payload.append(
//         "amount",
//         String(currentPackage.price ?? "")
//       );

//       payload.append(
//         "merged_document",
//         {
//           uri: selectedFile.uri,
//           name: selectedFile.name,
//           type: selectedFile.mimeType || "application/pdf",
//         } as any
//       );

//       Object.keys(formData).forEach((key) => {
//         payload.append(
//           key,
//           formData[key as keyof FormFields]
//         );
//       });

//       const baseUrl = String(api_url ?? "").replace(/\/+$/, "");
// console.log(payload)

//       const response = await fetch(
//         `${baseUrl}/process_cac_registration.php`,
//         {
//           method: "POST",
//           body: payload,
//         }
//       );

      

//       const data = await response.json();

//       if (data.success) {
//         showCustomAlert(
//           "Application Received",
//           "Your corporate filing and documentation package have been queued successfully.",
//           "success"
//         );

//         setSelectedType(null);
//         setSelectedFile(null);
//         setFormData(INITIAL_FIELDS);

//         fetchUserProfileById?.();
//       } else {
//         showCustomAlert(
//           "Filing Registration Failed",
//           data.error || "Server error processing request.",
//           "error"
//         );
//       }
//     } catch {
//       showCustomAlert(
//         "System Exception",
//         "Communication network pipeline upload tracking error.",
//         "error"
//       );
//     } finally {
//       setIsSubmitting(false);
//     }
//   };



const submitApplication = async () => {
  if (!selectedType || !currentPackage) return;

  const requiredFields: {
    key: keyof FormFields;
    label: string;
  }[] = [
    { key: "proposedName1", label: "Proposed Business Name Option 1" },
    { key: "proposedName2", label: "Proposed Business Name Option 2" },
    { key: "natureOfBusiness", label: "Nature of Business" },
    { key: "proprietorName", label: "Proprietor Legal Name" },
    { key: "proprietorPhone", label: "Phone Number" },
    { key: "proprietorEmail", label: "Email Address" },
    { key: "businessAddress", label: "Business Address" },
  ];

  const missingFields = requiredFields.filter(
    (field) => !String(formData[field.key] ?? "").trim()
  );

  if (missingFields.length > 0) {
    showCustomAlert(
      "Missing Required Fields",
      `Please complete the following fields:\n\n${missingFields
        .map((field) => `• ${field.label}`)
        .join("\n")}`,
      "warning"
    );

    return;
  }

  if (!selectedFile) {
    showCustomAlert(
      "File Required",
      "Please merge and upload the required documentation attachments packet.",
      "warning"
    );

    return;
  }

  if (!user?.id) {
    showCustomAlert(
      "User Error",
      "Your user ID could not be identified. Please log in again.",
      "error"
    );

    return;
  }

  const price = Number(currentPackage.price ?? 0);

  showCustomAlert(
    "Confirm Registration Request",
    `Authorize payment of ₦${price.toLocaleString()} for your ${currentPackage.title}? This will be deducted from your wallet balance.`,
    "confirm",
    [
      {
        label: "Cancel",
        style: "secondary",
        onPress: closeCustomAlert,
      },
      {
        label: "Pay & Submit Application",
        style: "primary",
        onPress: () => {
          closeCustomAlert();
          void uploadApplication();
        },
      },
    ]
  );
};



// const uploadApplication = async () => {
//   if (!selectedType || !currentPackage || !selectedFile) return;

//   setIsSubmitting(true);

//   try {
//     const payload = new FormData();

//     payload.append("userId", String(user?.id ?? ""));
//     payload.append("registrationType", selectedType);
//     payload.append("amount", String(currentPackage.price ?? ""));

//     payload.append(
//       "merged_document",
//       {
//         uri: selectedFile.uri,
//         name: selectedFile.name,
//         type: selectedFile.mimeType || "application/pdf",
//       } as any
//     );

//     Object.keys(formData).forEach((key) => {
//       payload.append(
//         key,
//         String(formData[key as keyof FormFields] ?? "").trim()
//       );
//     });

//     // Debug each FormData field
//     console.log("========== CAC FORM DATA ==========");

//     Object.entries(formData).forEach(([key, value]) => {
//       console.log(`${key}:`, value);
//     });

//     console.log("userId:", user?.id);
//     console.log("registrationType:", selectedType);
//     console.log("amount:", currentPackage.price);
//     console.log("merged_document:", selectedFile);

//     console.log("==================================");

//     const baseUrl = String(api_url ?? "").replace(/\/+$/, "");

//     const response = await fetch(
//       `${baseUrl}/process_cac_registration.php`,
//       {
//         method: "POST",
//         body: payload,
//       }
//     );

//     const responseText = await response.text();

//     console.log("CAC HTTP STATUS:", response.status);
//     console.log("CAC RAW RESPONSE:", responseText);

//     let data;

//     try {
//       data = JSON.parse(responseText);
//     } catch {
//       showCustomAlert(
//         "Invalid Server Response",
//         `The server did not return valid JSON.\n\n${responseText}`,
//         "error"
//       );

//       return;
//     }

//     if (data.success) {
//       showCustomAlert(
//         "Application Received",
//         "Your corporate filing and documentation package have been queued successfully.",
//         "success"
//       );

//       setSelectedType(null);
//       setSelectedFile(null);
//       setFormData(INITIAL_FIELDS);

//       fetchUserProfileById?.();
//     } else {
//       showCustomAlert(
//         "Filing Registration Failed",
//         data.error || "Server error processing request.",
//         "error"
//       );
//     }
//   } catch (error) {
//     console.log("CAC UPLOAD ERROR:", error);

//     showCustomAlert(
//       "System Exception",
//       "Communication network pipeline upload tracking error.",
//       "error"
//     );
//   } finally {
//     setIsSubmitting(false);
//   }
// };


const uploadApplication = async () => {
    setIsSubmitting(true);
  try {
    const apiUrl = `${api_url.replace(/\/+$/, "")}/process_cac_registration.php`;

    const payload = new FormData();

    payload.append("userId", String(user?.id));
    payload.append("registrationType", selectedType);
    payload.append("amount", String(currentPackage.price ?? ""));

    payload.append("proposedName1", formData.proposedName1.trim());
    payload.append("proposedName2", formData.proposedName2.trim());
    payload.append("natureOfBusiness", formData.natureOfBusiness.trim());
    payload.append("proprietorName", formData.proprietorName.trim());
    payload.append("proprietorPhone", formData.proprietorPhone.trim());
    payload.append("proprietorEmail", formData.proprietorEmail.trim());
    payload.append("businessAddress", formData.businessAddress.trim());

    if (!selectedFile) {
      showCustomAlert(
        "Document Required",
        "Please select your merged requirements PDF document.",
        "error"
      );
      return;
    }

    // Expo Web upload
    if (Platform.OS === "web") {
      let webFile = selectedFile.file;

      // If the DocumentPicker asset doesn't contain its File object,
      // retrieve the Blob using the browser Blob URI.
      if (!webFile) {
        const fileResponse = await fetch(selectedFile.uri);
        webFile = await fileResponse.blob();
      }

      payload.append(
        "merged_document",
        webFile,
        selectedFile.name || "requirements.pdf"
      );
    } else {
      // Android / iOS upload
      payload.append(
        "merged_document",
        {
          uri: selectedFile.uri,
          name: selectedFile.name || "requirements.pdf",
          type: selectedFile.mimeType || "application/pdf",
        } as any
      );
    }

    console.log("CAC UPLOAD PLATFORM:", Platform.OS);
    console.log("CAC UPLOAD EMAIL:", formData.proprietorEmail);
    console.log("CAC UPLOAD FILE:", selectedFile.name);

    const response = await fetch(apiUrl, {
      method: "POST",
      body: payload,
    });

    const responseText = await response.text();

    console.log("CAC HTTP STATUS:", response.status);
    console.log("CAC RAW RESPONSE:", responseText);

    let result;

    try {
      result = JSON.parse(responseText);
    } catch {
      showCustomAlert(
        "Server Error",
        "The server returned an invalid response.",
        "error"
      );
      return;
    }

    if (result.success) {
      showCustomAlert(
        "Application Submitted",
        result.message || "Your CAC application was submitted successfully.",
        "success"
      );

      await fetchUserProfileById(user.id);
    } else {
      showCustomAlert(
        "Submission Failed",
        result.error || "Unable to submit your CAC application.",
        "error"
      );
    }
  } catch (error: any) {
    console.error("CAC UPLOAD ERROR:", error);

    showCustomAlert(
      "Upload Error",
      error.message || "Something went wrong while submitting your application.",
      "error"
    );
  }finally {
    setIsSubmitting(false);
  }
};


  const handleBackToHome = () =>
    router.replace("/(tabs)/home");

  const renderField = (
    label: string,
    name: keyof FormFields,
    placeholder: string,
    keyboardType:
      | "default"
      | "phone-pad"
      | "email-address" = "default",
    helper?: string
  ) => (
    <View style={styles.formGroup} key={name}>
      <Text style={styles.label}>{label}</Text>

      <TextInput
        style={styles.input}
        value={formData[name]}
        onChangeText={(value) =>
          updateField(name, value)
        }
        placeholder={placeholder}
        placeholderTextColor="#94a3b8"
        keyboardType={keyboardType}
        autoCapitalize={
          keyboardType === "email-address"
            ? "none"
            : "sentences"
        }
        editable={!isSubmitting}
      />

      {!!helper && (
        <Text style={styles.helpText}>{helper}</Text>
      )}
    </View>
  );


    if (!selectedType) {
    return (
      <ScrollView
        style={styles.page}
        contentContainerStyle={styles.pageContent}
      >
        <View style={styles.mainHeader}>
          <Text style={styles.title}>
            CAC Registration
          </Text>

          <Text style={styles.subtitle}>
            Register your legal entity structural profiles
            with the Corporate Affairs Commission
          </Text>
        </View>

        {(Object.keys(registrationOptions) as RegistrationType[]).map(
          (type) => {
            const option = registrationOptions[type];

            return (
              <Pressable
                key={type}
                style={({ pressed }) => [
                  styles.optionCard,
                  pressed && styles.cardPressed,
                ]}
                onPress={() => setSelectedType(type)}
              >
                <View>
                  <Text style={styles.cardTitle}>
                    {option.title}
                  </Text>

                  <Text style={styles.cardDescription}>
                    {option.description}
                  </Text>
                </View>

                <View style={styles.cardBottom}>
                  <Text style={styles.priceTag}>
                    ₦{formatPrice(option.price)}
                  </Text>

                  <View style={styles.metaInfo}>
                    <Text style={styles.metaText}>
                      Processing Window: {option.time}
                    </Text>
                  </View>

                  <View style={styles.chooseRow}>
                    <Text style={styles.chooseText}>
                      Choose package
                    </Text>

                    <Ionicons
                      name="arrow-forward-circle"
                      size={22}
                      color="#2563eb"
                    />
                  </View>
                </View>
              </Pressable>
            );
          }
        )}

        <Pressable
          onPress={handleBackToHome}
          style={styles.dashboardBackButton}
        >
          <Ionicons
            name="arrow-back"
            size={24}
            color="#0B1B48"
          />

          <Text style={styles.dashboardBackButtonText}>
            Back to Dashboard
          </Text>
        </Pressable>
      </ScrollView>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={styles.page}
        contentContainerStyle={styles.pageContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.formContainer}>
          <View style={styles.formHeader}>
            <View style={styles.headerTextContainer}>
              <Text style={styles.formTitle}>
                {currentPackage?.title} Filing
              </Text>

              <Text style={styles.costText}>
                Cost: ₦{formatPrice(currentPackage?.price)}
              </Text>
            </View>

            <Pressable
              style={styles.backButton}
              onPress={() => {
                setSelectedType(null);
                setSelectedFile(null);
              }}
              disabled={isSubmitting}
            >
              <Text style={styles.backButtonText}>
                Change Type
              </Text>
            </Pressable>
          </View>

          {renderField(
            "Proposed Business Name Option 1 *",
            "proposedName1",
            "First Choice Name Preference"
          )}

          {renderField(
            "Proposed Business Name Option 2 *",
            "proposedName2",
            "Alternative Name Preference if Option 1 is denied"
          )}

          {renderField(
            "Core Business Scope/Nature *",
            "natureOfBusiness",
            "e.g., Software Development, Farming, Retail Logistics"
          )}

          {renderField(
            "Primary Applicant/Proprietor Legal Name *",
            "proprietorName",
            "Full legal spelling name"
          )}

          {renderField(
            "Contact Mobile Line Phone Number *",
            "proprietorPhone",
            "Active Phone Line",
            "phone-pad"
          )}

          {renderField(
            "Contact Email Address *",
            "proprietorEmail",
            "To receive certificate updates",
            "email-address"
          )}

          {renderField(
            "Principal Registered Office Place Address *",
            "businessAddress",
            "Physical business operation street address",
            "default",
            "Must be a verifiable address location context inside Nigeria boundaries."
          )}

          <View style={styles.formGroup}>
            <Text style={styles.label}>
              Required Package Attachments PDF File *
            </Text>

            <View style={styles.instructionsBox}>
              <Text style={styles.instructionsTitle}>
                Merge all the following documents into ONE
                single PDF file before uploading:
              </Text>

              {currentPackage?.requirements.map(
                (requirement, index) => (
                  <View
                    key={index}
                    style={styles.requirementRow}
                  >
                    <Text style={styles.bullet}>•</Text>

                    <Text style={styles.requirementText}>
                      {requirement}
                    </Text>
                  </View>
                )
              )}
            </View>

            <Pressable
              style={styles.filePicker}
              onPress={pickPdf}
              disabled={isSubmitting}
            >
              <Ionicons
                name="document-attach-outline"
                size={23}
                color="#2563eb"
              />

              <Text style={styles.filePickerText}>
                {selectedFile
                  ? "Change selected PDF"
                  : "Select PDF document"}
              </Text>

              <Ionicons
                name="folder-open-outline"
                size={20}
                color="#64748b"
              />
            </Pressable>

            {selectedFile && (
              <View style={styles.selectedFileRow}>
                <Ionicons
                  name="document-text"
                  size={18}
                  color="#16a34a"
                />

                <Text
                  style={styles.selectedFileName}
                  numberOfLines={2}
                >
                  {selectedFile.name}
                </Text>

                <Pressable
                  onPress={() => setSelectedFile(null)}
                >
                  <Ionicons
                    name="close-circle"
                    size={20}
                    color="#dc2626"
                  />
                </Pressable>
              </View>
            )}

            <Text style={styles.helpText}>
              Accepts only standard .pdf documents file
              structures (Max size limit: 25MB).
            </Text>
          </View>

          <Pressable
            style={[
              styles.submitButton,
              isSubmitting && styles.submitDisabled,
            ]}
            onPress={submitApplication}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <ActivityIndicator color="#fff" />

                <Text style={styles.submitButtonText}>
                  Uploading...
                </Text>
              </>
            ) : (
              <Text style={styles.submitButtonText}>
                Submit Secure Corporate Filing Order
              </Text>
            )}
          </Pressable>

          <Pressable
            onPress={handleBackToHome}
            style={styles.dashboardBackButton}
          >
            <Ionicons
              name="arrow-back"
              size={24}
              color="#0B1B48"
            />

            <Text style={styles.dashboardBackButtonText}>
              Back to Dashboard
            </Text>
          </Pressable>
        </View>
      </ScrollView>



            <Modal
        transparent
        visible={customAlert.visible}
        animationType="fade"
        onRequestClose={closeCustomAlert}
      >
        <View style={styles.alertOverlay}>
          <View style={styles.alertCard}>
            <View
              style={[
                styles.alertIconCircle,
                customAlert.type === "success"
                  ? styles.alertSuccess
                  : customAlert.type === "error"
                  ? styles.alertError
                  : customAlert.type === "warning"
                  ? styles.alertWarning
                  : styles.alertInfo,
              ]}
            >
              <Ionicons
                name={
                  customAlert.type === "success"
                    ? "checkmark-circle"
                    : customAlert.type === "error"
                    ? "close-circle"
                    : customAlert.type === "warning"
                    ? "alert-circle"
                    : customAlert.type === "confirm"
                    ? "help-circle"
                    : "information-circle"
                }
                size={34}
                color="#fff"
              />
            </View>

            <Text style={styles.alertTitle}>
              {customAlert.title}
            </Text>

            <Text style={styles.alertMessage}>
              {customAlert.message}
            </Text>

            <View style={styles.alertButtons}>
              {(
                customAlert.buttons ?? [
                  {
                    label: "OK",
                    style: "primary" as const,
                    onPress: closeCustomAlert,
                  },
                ]
              ).map((button, index) => (
                <Pressable
                  key={index}
                  style={[
                    styles.alertButton,
                    button.style === "secondary"
                      ? styles.alertSecondaryButton
                      : button.style === "danger"
                      ? styles.alertDangerButton
                      : styles.alertPrimaryButton,
                  ]}
                  onPress={
                    button.onPress ?? closeCustomAlert
                  }
                >
                  <Text
                    style={[
                      styles.alertButtonText,
                      button.style === "secondary"
                        ? styles.alertSecondaryText
                        : styles.alertPrimaryText,
                    ]}
                  >
                    {button.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },

  page: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },

  pageContent: {
    padding: 12,
    paddingBottom: 28,
    maxWidth: 820,
    width: "100%",
    alignSelf: "center",
    paddingTop:40
  },

  mainHeader: {
    alignItems: "center",
    marginBottom: 26,
    paddingHorizontal: 8,
  },

  title: {
    fontSize: 28,
    color: "#2563eb",
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 8,
  },

  subtitle: {
    color: "#64748b",
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
  },

  optionCard: {
    backgroundColor: "#fff",
    // borderWidth: 2,
    borderColor: "#e2e8f0",
    borderRadius: 16,
    padding: 24,
    marginBottom: 18,
    minHeight: 220,
    justifyContent: "space-between",
    elevation: 2,
  },

  cardPressed: {
    borderColor: "#2563eb",
    opacity: 0.94,
  },

  cardTitle: {
    marginBottom: 8,
    fontSize: 21,
    color: "#1e293b",
    fontWeight: "700",
  },

  cardDescription: {
    marginBottom: 22,
    color: "#64748b",
    fontSize: 14.5,
    lineHeight: 21,
  },

  cardBottom: {
    gap: 8,
  },

  priceTag: {
    fontSize: 27,
    fontWeight: "800",
    color: "#2563eb",
    marginBottom: 3,
  },

  metaInfo: {
    alignSelf: "flex-start",
    backgroundColor: "#f1f5f9",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },

  metaText: {
    fontSize: 12.5,
    color: "#475569",
    fontWeight: "500",
  },

  chooseRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
  },

  chooseText: {
    color: "#2563eb",
    fontWeight: "700",
    fontSize: 14,
  },

  formContainer: {
    // backgroundColor: "#fff",
    // borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 16,
    padding: 12,
    // elevation: 2,
  },

  formHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    paddingBottom: 16,
    marginBottom: 22,
    gap: 8,
  },

  headerTextContainer: {
    flex: 1,
  },

  formTitle: {
    fontSize: 20,
    color: "#0f172a",
    fontWeight: "700",
    marginBottom: 4,
  },

  costText: {
    fontSize: 14,
    color: "#2563eb",
    fontWeight: "700",
  },

  backButton: {
    backgroundColor: "#f1f5f9",
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 8,
  },

  backButtonText: {
    color: "#334155",
    fontWeight: "600",
    fontSize: 13,
  },

  formGroup: {
    marginBottom: 18,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 7,
  },

  input: {
    width: "100%",
    paddingVertical: 11,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    color: "#0f172a",
    fontSize: 15,
    backgroundColor: "#fff",
  },

  helpText: {
    display: "flex",
    fontSize: 12.5,
    color: "#64748b",
    marginTop: 5,
    lineHeight: 18,
  },

  instructionsBox: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#cbd5e1",
    padding: 13,
    borderRadius: 8,
    marginBottom: 12,
  },

  instructionsTitle: {
    color: "#334155",
    fontSize: 13.5,
    fontWeight: "700",
    marginBottom: 8,
    lineHeight: 19,
  },

  requirementRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 5,
  },

  bullet: {
    color: "#475569",
    fontSize: 14,
    marginRight: 7,
    lineHeight: 20,
  },

  requirementText: {
    flex: 1,
    fontSize: 13,
    color: "#475569",
    lineHeight: 20,
  },

  filePicker: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    padding: 13,
    backgroundColor: "#fff",
  },

  filePickerText: {
    color: "#2563eb",
    fontWeight: "600",
    flex: 1,
    marginHorizontal: 10,
  },

  selectedFileRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f0fdf4",
    borderRadius: 8,
    padding: 10,
    marginTop: 8,
    gap: 8,
  },

  selectedFileName: {
    color: "#166534",
    flex: 1,
    fontSize: 13,
  },

  submitButton: {
    width: "100%",
    backgroundColor: "#2563eb",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 9,
    marginTop: 8,
    minHeight: 50,
  },

  submitDisabled: {
    backgroundColor: "#93c5fd",
  },

  submitButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
    textAlign: "center",
  },

  alertOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.58)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },

  alertCard: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    elevation: 12,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 16,
    shadowOffset: {
      width: 0,
      height: 8,
    },
  },

  alertIconCircle: {
    width: 62,
    height: 62,
    borderRadius: 31,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },

  alertSuccess: {
    backgroundColor: "#16a34a",
  },

  alertError: {
    backgroundColor: "#dc2626",
  },

  alertWarning: {
    backgroundColor: "#d97706",
  },

  alertInfo: {
    backgroundColor: "#2563eb",
  },

  alertTitle: {
    color: "#0f172a",
    fontSize: 20,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 10,
  },

  alertMessage: {
    color: "#475569",
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
    marginBottom: 22,
  },

  alertButtons: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
    flexWrap: "wrap",
  },

  alertButton: {
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    flexGrow: 1,
  },

  alertPrimaryButton: {
    backgroundColor: "#2563eb",
  },

  alertSecondaryButton: {
    backgroundColor: "#f1f5f9",
  },

  alertDangerButton: {
    backgroundColor: "#dc2626",
  },

  alertButtonText: {
    fontSize: 14,
    fontWeight: "700",
    textAlign: "center",
  },

  alertPrimaryText: {
    color: "#fff",
  },

  alertSecondaryText: {
    color: "#334155",
  },

  dashboardBackButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: "#F1F5F9",
    marginTop: 10,
  },

  dashboardBackButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#0B1B48",
    textAlign: "center",
  },
});