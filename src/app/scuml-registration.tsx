
// import React, { useContext, useState } from "react";
// import {
//   ActivityIndicator,
//   SafeAreaView,
//   ScrollView,
//   View,
//   Text,
//   TextInput,
//   Pressable,
//   Modal,
//   Platform,
//   StyleSheet,
//   KeyboardAvoidingView,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import * as DocumentPicker from "expo-document-picker";
// import DateTimePicker from "@react-native-community/datetimepicker";
// import { useApp } from "@/context/AppContext";


// // --------------------------------------------------
// // TYPES
// // --------------------------------------------------

// type Step = 1 | 2 | 3 | 4;

// type ScumlDocument = DocumentPicker.DocumentPickerAsset;

// type FormDataType = {
//   directorName: string;
//   tinNumber: string;
//   dob: string;
//   nin: string;
//   bvn: string;
//   email: string;
//   phone: string;
//   companyAddress: string;
//   businessCategory: "regular" | "oil_gas";
//   natureOfBusiness: string;
//   bankName: string;
//   accountNumber: string;
//   accountName: string;
//   mergedPdf: ScumlDocument | null;
// };

// type AlertType = "success" | "error" | "warning" | "confirm" | "loading";

// type AlertState = {
//   visible: boolean;
//   type: AlertType;
//   title: string;
//   message: string;
//   confirmText?: string;
//   cancelText?: string;
//   onConfirm?: () => void;
//   onCancel?: () => void;
// };

// // --------------------------------------------------
// // MAIN COMPONENT
// // --------------------------------------------------

// export default function ScumlRegistrationPage() {
//   const { api_url, user, fetchUserProfileById, prices } = useApp();
// // const [showDatePicker, setShowDatePicker] = useState(false);
// const [selectedDate, setSelectedDate] = useState(new Date());
//   // --------------------------------------------------
//   // PRICING
//   // --------------------------------------------------

//   const regularSCUMLPriceItem = prices?.find(
//     (p: any) => String(p.id) === "26"
//   );

//   const oilandgasSCUMLPriceItem = prices?.find(
//     (p: any) => String(p.id) === "27"
//   );

//   const BASE_PRICE_REGULAR = Number(
//     regularSCUMLPriceItem?.price || 0
//   );

//   const BASE_PRICE_OIL_GAS = Number(
//     oilandgasSCUMLPriceItem?.price || 0
//   );

//   // --------------------------------------------------
//   // STEP STATE
//   // --------------------------------------------------

//   const [currentStep, setCurrentStep] = useState<Step>(1);

//   // --------------------------------------------------
//   // FORM STATE
//   // --------------------------------------------------

//   const [formData, setFormData] = useState<FormDataType>({
//     directorName: "",
//     tinNumber: "",
//     dob: "",
//     nin: "",
//     bvn: "",
//     email: "",
//     phone: "",
//     companyAddress: "",
//     businessCategory: "regular",
//     natureOfBusiness: "",
//     bankName: "",
//     accountNumber: "",
//     accountName: "",
//     mergedPdf: null,
//   });

//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [showDatePicker, setShowDatePicker] = useState(false);

//   // --------------------------------------------------
//   // CUSTOM ALERT STATE
//   // --------------------------------------------------

//   const [alertState, setAlertState] = useState<AlertState>({
//     visible: false,
//     type: "error",
//     title: "",
//     message: "",
//   });

//   // --------------------------------------------------
//   // CURRENT PRICE
//   // --------------------------------------------------

//   const currentPrice =
//     formData.businessCategory === "oil_gas"
//       ? BASE_PRICE_OIL_GAS
//       : BASE_PRICE_REGULAR;

//   const formatCurrency = (amount: number) =>
//     `₦${Number(amount || 0).toLocaleString("en-NG", {
//       minimumFractionDigits: 0,
//       maximumFractionDigits: 2,
//     })}`;

//   // --------------------------------------------------
//   // FORM INPUT HANDLERS
//   // --------------------------------------------------

//   const handleInputChange = (
//     name: keyof FormDataType,
//     value: string
//   ) => {
//     setFormData((prev) => ({
//       ...prev,
//       [name]: value,
//     }));
//   };

//   const handleNumericChange = (
//     name: keyof FormDataType,
//     value: string,
//     maxLength: number
//   ) => {
//     const cleanValue = value.replace(/\D/g, "").slice(0, maxLength);

//     setFormData((prev) => ({
//       ...prev,
//       [name]: cleanValue,
//     }));
//   };

//   // --------------------------------------------------
//   // CUSTOM ALERT FUNCTIONS
//   // --------------------------------------------------

//   const showCustomAlert = (
//     type: AlertType,
//     title: string,
//     message: string,
//     options?: {
//       confirmText?: string;
//       cancelText?: string;
//       onConfirm?: () => void;
//       onCancel?: () => void;
//     }
//   ) => {
//     setAlertState({
//       visible: true,
//       type,
//       title,
//       message,
//       confirmText: options?.confirmText,
//       cancelText: options?.cancelText,
//       onConfirm: options?.onConfirm,
//       onCancel: options?.onCancel,
//     });
//   };

//   const closeAlert = () => {
//     setAlertState((prev) => ({
//       ...prev,
//       visible: false,
//     }));
//   };

//   const handleAlertConfirm = () => {
//     const callback = alertState.onConfirm;
//     closeAlert();

//     if (callback) {
//       callback();
//     }
//   };

//   const handleAlertCancel = () => {
//     const callback = alertState.onCancel;
//     closeAlert();

//     if (callback) {
//       callback();
//     }
//   };

//   // --------------------------------------------------
//   // STEP 1 VALIDATION
//   // --------------------------------------------------

//   const validateStep1 = () => {
//     if (
//       !formData.directorName.trim() ||
//       !formData.tinNumber.trim() ||
//       !formData.dob.trim() ||
//       !formData.email.trim() ||
//       !formData.nin.trim() ||
//       !formData.bvn.trim() ||
//       !formData.phone.trim() ||
//       !formData.companyAddress.trim() ||
//       !formData.natureOfBusiness.trim()
//     ) {
//       showCustomAlert(
//         "error",
//         "Missing Details",
//         "Please complete all Director and Corporate Information fields."
//       );

//       return false;
//     }

//     if (formData.nin.length !== 11) {
//       showCustomAlert(
//         "error",
//         "Invalid NIN",
//         "The NIN must contain exactly 11 numeric digits."
//       );

//       return false;
//     }

//     if (formData.bvn.length !== 11) {
//       showCustomAlert(
//         "error",
//         "Invalid BVN",
//         "The BVN must contain exactly 11 numeric digits."
//       );

//       return false;
//     }

//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

//     if (!emailRegex.test(formData.email.trim())) {
//       showCustomAlert(
//         "error",
//         "Invalid Email",
//         "Please enter a valid email address."
//       );

//       return false;
//     }

//     return true;
//   };

//   // --------------------------------------------------
//   // STEP 2 VALIDATION
//   // --------------------------------------------------

//   const validateStep2 = () => {
//     if (
//       !formData.bankName.trim() ||
//       !formData.accountNumber.trim() ||
//       !formData.accountName.trim()
//     ) {
//       showCustomAlert(
//         "error",
//         "Missing Bank Details",
//         "Please complete all bank account information fields."
//       );

//       return false;
//     }

//     if (formData.accountNumber.length !== 10) {
//       showCustomAlert(
//         "error",
//         "Invalid Account Number",
//         "The account number must contain exactly 10 numeric digits."
//       );

//       return false;
//     }

//     return true;
//   };

//   // --------------------------------------------------
//   // STEP 3 VALIDATION
//   // --------------------------------------------------

//   const validateStep3 = () => {
//     if (!formData.mergedPdf) {
//       showCustomAlert(
//         "error",
//         "Document Required",
//         "Please upload your combined SCUML registration PDF."
//       );

//       return false;
//     }

//     return true;
//   };

//   // --------------------------------------------------
//   // STEP NAVIGATION
//   // --------------------------------------------------

//   const handleNextStep = () => {
//     if (currentStep === 1 && !validateStep1()) {
//       return;
//     }

//     if (currentStep === 2 && !validateStep2()) {
//       return;
//     }

//     if (currentStep === 3 && !validateStep3()) {
//       return;
//     }

//     if (currentStep < 4) {
//       setCurrentStep((prev) => (prev + 1) as Step);
//     }
//   };

//   const handlePrevStep = () => {
//     if (currentStep > 1) {
//       setCurrentStep((prev) => (prev - 1) as Step);
//     }
//   };

//   // --------------------------------------------------
//   // DATE OF BIRTH PICKER
//   // --------------------------------------------------

//   const handleDateChange = (_event: any, selectedDate?: Date) => {
//     setShowDatePicker(false);

//     if (selectedDate) {
//       const year = selectedDate.getFullYear();
//       const month = String(selectedDate.getMonth() + 1).padStart(2, "0");
//       const day = String(selectedDate.getDate()).padStart(2, "0");

//       handleInputChange("dob", `${year}-${month}-${day}`);
//     }
//   };

//   // --------------------------------------------------
//   // PDF UPLOAD
//   // --------------------------------------------------

//   const handleFileChange = async () => {
//     try {
//       const result = await DocumentPicker.getDocumentAsync({
//         type: "application/pdf",
//         multiple: false,
//         copyToCacheDirectory: true,
//       });

//       if (result.canceled) {
//         return;
//       }

//       const file = result.assets[0];

//       const fileName = file.name || "";
//       const mimeType = file.mimeType || "";

//       const isPdf =
//         mimeType === "application/pdf" ||
//         fileName.toLowerCase().endsWith(".pdf");

//       if (!isPdf) {
//         showCustomAlert(
//           "error",
//           "Invalid Format",
//           "Please upload a PDF file only."
//         );

//         return;
//       }

//       // Preserves the original 30MB upload threshold.
//       // The original UI message states 25MB.
//       const maxAllowedSize = 30 * 1024 * 1024;

//       if (file.size && file.size > maxAllowedSize) {
//         showCustomAlert(
//           "error",
//           "File Too Large",
//           "This PDF exceeds the 25MB limit. Please compress it before uploading."
//         );

//         return;
//       }

//       setFormData((prev) => ({
//         ...prev,
//         mergedPdf: file,
//       }));
//     } catch (error) {
//       console.error("SCUML document selection error:", error);

//       showCustomAlert(
//         "error",
//         "Upload Error",
//         "Unable to select the PDF document. Please try again."
//       );
//     }
//   };

//   // --------------------------------------------------
//   // FINAL SUBMISSION
//   // --------------------------------------------------

//   const handleFinalSubmit = () => {
//     if (!validateStep1() || !validateStep2() || !validateStep3()) {
//       return;
//     }

//     showCustomAlert(
//       "confirm",
//       "Confirm Registration",
//       `You are about to submit your application. A fee of ${formatCurrency(
//         currentPrice
//       )} will be deducted from your wallet balance.`,
//       {
//         confirmText: "Yes, Submit & Pay",
//         cancelText: "Cancel",
//         onConfirm: () => {
//           submitApplication();
//         },
//       }
//     );
//   };

//   // --------------------------------------------------
//   // BACKEND SUBMISSION
//   // --------------------------------------------------

//   const submitApplication = async () => {
//     if (isSubmitting) {
//       return;
//     }

//     try {
//       setIsSubmitting(true);

//       showCustomAlert(
//         "loading",
//         "Submitting Your Application...",
//         "Please wait while we upload your document and process your payment. Do not close this page."
//       );

//       const uploadData = new FormData();

//       // User identification
//       uploadData.append("userId", String(user?.id ?? ""));

//       // Director information
//       uploadData.append("directorName", formData.directorName);
//       uploadData.append("tinNumber", formData.tinNumber);
//       uploadData.append("dob", formData.dob);
//       uploadData.append("email", formData.email);
//       uploadData.append("phone", formData.phone);
//       uploadData.append("nin", formData.nin);
//       uploadData.append("bvn", formData.bvn);

//       // Business information
//       uploadData.append(
//         "businessCategory",
//         formData.businessCategory
//       );

//       uploadData.append(
//         "companyAddress",
//         formData.companyAddress
//       );

//       uploadData.append(
//         "natureOfBusiness",
//         formData.natureOfBusiness
//       );

//       // Bank information
//       uploadData.append("bankName", formData.bankName);
//       uploadData.append("accountNumber", formData.accountNumber);
//       uploadData.append("accountName", formData.accountName);

//       // --------------------------------------------------
//       // WEB PDF UPLOAD
//       // --------------------------------------------------

//       if (formData.mergedPdf) {
//         if (Platform.OS === "web") {
//           let fileToUpload: any = (formData.mergedPdf as any).file;

//           if (!fileToUpload) {
//             const fileResponse = await fetch(formData.mergedPdf.uri);
//             fileToUpload = await fileResponse.blob();
//           }

//           uploadData.append(
//             "scuml_document",
//             fileToUpload,
//             formData.mergedPdf.name || "scuml_registration.pdf"
//           );
//         } else {
//           // --------------------------------------------------
//           // IOS / ANDROID PDF UPLOAD
//           // --------------------------------------------------

//           uploadData.append(
//             "scuml_document",
//             {
//               uri: formData.mergedPdf.uri,
//               name:
//                 formData.mergedPdf.name ||
//                 "scuml_registration.pdf",
//               type:
//                 formData.mergedPdf.mimeType ||
//                 "application/pdf",
//             } as any
//           );
//         }
//       }

//       // --------------------------------------------------
//       // API REQUEST
//       // --------------------------------------------------

//       const response = await fetch(
//         `${api_url}/register_scuml.php`,
//         {
//           method: "POST",
//           body: uploadData,
//           // Do not manually set Content-Type.
//           // Multipart boundary is handled automatically.
//         }
//       );

//       const responseText = await response.text();

//       let data: any;

//       try {
//         data = JSON.parse(responseText);
//       } catch {
//         throw new Error("The server returned an invalid response.");
//       }

//       if (!response.ok) {
//         throw new Error(`HTTP error: ${response.status}`);
//       }

//       // --------------------------------------------------
//       // SUCCESS
//       // --------------------------------------------------

//       if (data.success) {
//         setIsSubmitting(false);

//         showCustomAlert(
//           "success",
//           "Submission Successful!",
//           data.message ||
//             "Your application has been received. You can check the progress in your service history.",
//           {
//             confirmText: "Continue",
//             onConfirm: async () => {
//               // Reset form
//               setFormData({
//                 directorName: "",
//                 tinNumber: "",
//                 dob: "",
//                 nin: "",
//                 bvn: "",
//                 email: "",
//                 phone: "",
//                 companyAddress: "",
//                 businessCategory: "regular",
//                 natureOfBusiness: "",
//                 bankName: "",
//                 accountNumber: "",
//                 accountName: "",
//                 mergedPdf: null,
//               });

//               // Reset to step 1
//               setCurrentStep(1);

//               // Refresh dashboard profile
//               if (typeof fetchUserProfileById === "function") {
//                 try {
//                   await fetchUserProfileById();
//                 } catch (error) {
//                   console.error("Profile refresh error:", error);
//                 }
//               }
//             },
//           }
//         );
//       } else {
//         // --------------------------------------------------
//         // BACKEND ERROR
//         // --------------------------------------------------

//         setIsSubmitting(false);

//         showCustomAlert(
//           "error",
//           "Submission Failed",
//           data.error ||
//             "Something went wrong while processing your request. Please try again."
//         );
//       }
//     } catch (error) {
//       console.error("SCUML registration submission error:", error);

//       setIsSubmitting(false);

//       showCustomAlert(
//         "error",
//         "Connection Error",
//         "Could not connect to the server. Please check your internet connection and try again."
//       );
//     }
//   };

//   // --------------------------------------------------
//   // UI
//   // --------------------------------------------------

//   return (
//     <SafeAreaView style={styles.safeArea}>
//       <KeyboardAvoidingView
//         style={{ flex: 1 }}
//         behavior={Platform.OS === "ios" ? "padding" : undefined}
//       >
//         <ScrollView
//           contentContainerStyle={styles.scrollContent}
//           keyboardShouldPersistTaps="handled"
//           showsVerticalScrollIndicator={false}
//         >
//           <View style={styles.mainCard}>
//             {/* HEADER */}

//             <View style={styles.brandHeading}>
//               <Text style={styles.pageTitle}>
//                 SCUML Registration
//               </Text>

//               <Text style={styles.pageSubtitle}>
//                 Special Control Unit against Money Laundering Secure
//                 Validation Portal
//               </Text>

//               <View style={styles.priceTags}>
//                 <View style={styles.regularBadge}>
//                   <Text style={styles.regularBadgeText}>
//                     Regular: {formatCurrency(BASE_PRICE_REGULAR)}
//                   </Text>
//                 </View>

//                 <View style={styles.oilBadge}>
//                   <Text style={styles.oilBadgeText}>
//                     Oil & Gas: {formatCurrency(BASE_PRICE_OIL_GAS)}
//                   </Text>
//                 </View>
//               </View>
//             </View>

//             {/* STEP INDICATOR */}

//             <View style={styles.stepIndicator}>
//               <StepNode
//                 step={1}
//                 label="Director Info"
//                 active={currentStep >= 1}
//                 complete={currentStep > 1}
//               />

//               <StepLine active={currentStep > 1} />

//               <StepNode
//                 step={2}
//                 label="Bank Details"
//                 active={currentStep >= 2}
//                 complete={currentStep > 2}
//               />

//               <StepLine active={currentStep > 2} />

//               <StepNode
//                 step={3}
//                 label="Documents"
//                 active={currentStep >= 3}
//                 complete={currentStep > 3}
//               />

//               <StepLine active={currentStep > 3} />

//               <StepNode
//                 step={4}
//                 label="Review"
//                 active={currentStep === 4}
//                 complete={false}
//               />
//             </View>

//             {/* ====================================== */}
//             {/* STEP 1: DIRECTOR INFO                  */}
//             {/* ====================================== */}

//             {currentStep === 1 && (
//               <View>
//                 <SectionTitle title="Director & Corporate Information" />

//                 <FormField label="Director Full Name *">
//                   <TextInput
//                     style={styles.input}
//                     placeholder="John Doe"
//                     placeholderTextColor="#94a3b8"
//                     value={formData.directorName}
//                     onChangeText={(value) =>
//                       handleInputChange("directorName", value)
//                     }
//                   />
//                 </FormField>

//                 <FormField label="TIN Number *">
//                   <TextInput
//                     style={styles.input}
//                     placeholder="Corporate TIN Number"
//                     placeholderTextColor="#94a3b8"
//                     value={formData.tinNumber}
//                     onChangeText={(value) =>
//                       handleInputChange("tinNumber", value)
//                     }
//                   />
//                 </FormField>

//                 <FormField label="Date of Birth *">
//                   {/* <Pressable
//                     onPress={() => setShowDatePicker(true)}
//                     style={styles.dateInput}
//                   >
//                     <Text
//                       style={[
//                         styles.dateInputText,
//                         !formData.dob && styles.placeholderText,
//                       ]}
//                     >
//                       {formData.dob || "Select Date of Birth"}
//                     </Text>

//                     <Ionicons
//                       name="calendar-outline"
//                       size={20}
//                       color="#64748b"
//                     />
//                   </Pressable> */}

//                   <Pressable
//   onPress={() => setShowDatePicker(true)}
//   style={styles.dateInput}
// >
//   <Text style={{ color: formData.dob ? "#111827" : "#9CA3AF" }}>
//     {formData.dob || "Select Date of Birth"}
//   </Text>
// </Pressable>

// {showDatePicker && (
//   <DateTimePicker
//     value={selectedDate}
//     mode="date"
//     display={Platform.OS === "ios" ? "spinner" : "default"}
//     maximumDate={new Date()}
//     onChange={(event, date) => {
//       if (Platform.OS === "android") {
//         setShowDatePicker(false);
//       }

//       if (event.type === "set" && date) {
//         setSelectedDate(date);

//         const formattedDate = date.toISOString().split("T")[0];

//         setFormData((prev) => ({
//           ...prev,
//           dob: formattedDate,
//         }));
//       }
//     }}
//   />
// )}
//                 </FormField>

//                 {showDatePicker && (
//                   <DateTimePicker
//                     value={
//                       formData.dob
//                         ? new Date(formData.dob)
//                         : new Date(1990, 0, 1)
//                     }
//                     mode="date"
//                     display={
//                       Platform.OS === "ios"
//                         ? "spinner"
//                         : "default"
//                     }
//                     maximumDate={new Date()}
//                     onChange={handleDateChange}
//                   />
//                 )}

//                 <FormField label="Email Address *">
//                   <TextInput
//                     style={styles.input}
//                     placeholder="director@company.com"
//                     placeholderTextColor="#94a3b8"
//                     value={formData.email}
//                     onChangeText={(value) =>
//                       handleInputChange("email", value)
//                     }
//                     keyboardType="email-address"
//                     autoCapitalize="none"
//                   />
//                 </FormField>

//                 <FormField label="NIN (11 digits) *">
//                   <TextInput
//                     style={styles.input}
//                     placeholder="National Identity Number"
//                     placeholderTextColor="#94a3b8"
//                     value={formData.nin}
//                     onChangeText={(value) =>
//                       handleNumericChange("nin", value, 11)
//                     }
//                     keyboardType="numeric"
//                     maxLength={11}
//                   />
//                 </FormField>

//                 <FormField label="BVN (11 digits) *">
//                   <TextInput
//                     style={styles.input}
//                     placeholder="Bank Verification Number"
//                     placeholderTextColor="#94a3b8"
//                     value={formData.bvn}
//                     onChangeText={(value) =>
//                       handleNumericChange("bvn", value, 11)
//                     }
//                     keyboardType="numeric"
//                     maxLength={11}
//                   />
//                 </FormField>

//                 <FormField label="Phone Number *">
//                   <TextInput
//                     style={styles.input}
//                     placeholder="080XXXXXXXX"
//                     placeholderTextColor="#94a3b8"
//                     value={formData.phone}
//                     onChangeText={(value) =>
//                       handleInputChange("phone", value)
//                     }
//                     keyboardType="phone-pad"
//                   />
//                 </FormField>

//                 {/* BUSINESS CATEGORY */}

//                 <FormField label="Business Category *">
//                   <View style={styles.categoryContainer}>
//                     <Pressable
//                       onPress={() =>
//                         handleInputChange(
//                           "businessCategory",
//                           "regular"
//                         )
//                       }
//                       style={[
//                         styles.categoryOption,
//                         formData.businessCategory === "regular" &&
//                           styles.categorySelected,
//                       ]}
//                     >
//                       <Text
//                         style={[
//                           styles.categoryText,
//                           formData.businessCategory === "regular" &&
//                             styles.categoryTextSelected,
//                         ]}
//                       >
//                         Regular Business
//                       </Text>

//                       <Text
//                         style={[
//                           styles.categoryPrice,
//                           formData.businessCategory === "regular" &&
//                             styles.categoryTextSelected,
//                         ]}
//                       >
//                         {formatCurrency(BASE_PRICE_REGULAR)}
//                       </Text>
//                     </Pressable>

//                     <Pressable
//                       onPress={() =>
//                         handleInputChange(
//                           "businessCategory",
//                           "oil_gas"
//                         )
//                       }
//                       style={[
//                         styles.categoryOption,
//                         formData.businessCategory === "oil_gas" &&
//                           styles.categorySelectedOil,
//                       ]}
//                     >
//                       <Text
//                         style={[
//                           styles.categoryText,
//                           formData.businessCategory === "oil_gas" &&
//                             styles.categoryTextSelected,
//                         ]}
//                       >
//                         Oil & Gas
//                       </Text>

//                       <Text
//                         style={[
//                           styles.categoryPrice,
//                           formData.businessCategory === "oil_gas" &&
//                             styles.categoryTextSelected,
//                         ]}
//                       >
//                         {formatCurrency(BASE_PRICE_OIL_GAS)}
//                       </Text>
//                     </Pressable>
//                   </View>

//                   <Text style={styles.inputHint}>
//                     Oil & Gas businesses are subject to different
//                     regulatory tariffs.
//                   </Text>
//                 </FormField>

//                 {/* IDENTITY NOTICE */}

//                 <View style={styles.warningNotice}>
//                   <Text style={styles.warningNoticeText}>
//                     ⚠️ Important Notice for NIN & BVN: Ensure that the
//                     details provided match the official identity records
//                     of the managing director.
//                   </Text>
//                 </View>

//                 <FormField label="Company Address *">
//                   <TextInput
//                     style={styles.input}
//                     placeholder="Full physical operating corporate base address"
//                     placeholderTextColor="#94a3b8"
//                     value={formData.companyAddress}
//                     onChangeText={(value) =>
//                       handleInputChange("companyAddress", value)
//                     }
//                   />
//                 </FormField>

//                 <FormField label="Nature of Business *">
//                   <TextInput
//                     style={[styles.input, styles.multilineInput]}
//                     placeholder="Describe specific operating parameters of corporate activities..."
//                     placeholderTextColor="#94a3b8"
//                     value={formData.natureOfBusiness}
//                     onChangeText={(value) =>
//                       handleInputChange("natureOfBusiness", value)
//                     }
//                     multiline
//                     numberOfLines={4}
//                     textAlignVertical="top"
//                   />
//                 </FormField>
//               </View>
//             )}

//             {/* ====================================== */}
//             {/* STEP 2: BANK DETAILS                   */}
//             {/* ====================================== */}

//             {currentStep === 2 && (
//               <View>
//                 <SectionTitle title="Director Bank Account Details" />

//                 <View style={styles.infoAlert}>
//                   <Text style={styles.infoAlertText}>
//                     Note: Please ensure the bank details provided belong
//                     to a director of the company.
//                   </Text>
//                 </View>

//                 <FormField label="Bank Name *">
//                   <TextInput
//                     style={styles.input}
//                     placeholder="e.g. Zenith Bank, GTBank"
//                     placeholderTextColor="#94a3b8"
//                     value={formData.bankName}
//                     onChangeText={(value) =>
//                       handleInputChange("bankName", value)
//                     }
//                   />
//                 </FormField>

//                 <FormField label="Account Number (10 digits) *">
//                   <TextInput
//                     style={styles.input}
//                     placeholder="0123456789"
//                     placeholderTextColor="#94a3b8"
//                     value={formData.accountNumber}
//                     onChangeText={(value) =>
//                       handleNumericChange(
//                         "accountNumber",
//                         value,
//                         10
//                       )
//                     }
//                     keyboardType="numeric"
//                     maxLength={10}
//                   />
//                 </FormField>

//                 <FormField label="Account Name *">
//                   <TextInput
//                     style={styles.input}
//                     placeholder="Must match Director Profile Name"
//                     placeholderTextColor="#94a3b8"
//                     value={formData.accountName}
//                     onChangeText={(value) =>
//                       handleInputChange("accountName", value)
//                     }
//                     autoCapitalize="words"
//                   />
//                 </FormField>
//               </View>
//             )}

//             {/* ====================================== */}
//             {/* STEP 3: DOCUMENT UPLOAD                */}
//             {/* ====================================== */}

//             {currentStep === 3 && (
//               <View>
//                 <SectionTitle title="Upload Registration Documents" />

//                 <View style={styles.instructionCard}>
//                   <Text style={styles.instructionTitle}>
//                     📋 Instructions for Document Upload:
//                   </Text>

//                   <Text style={styles.instructionText}>
//                     To avoid server errors and secure your upload,
//                     please merge all required documents into ONE single
//                     PDF file before uploading.
//                   </Text>

//                   <View style={styles.documentList}>
//                     {[
//                       "CAC Certificate",
//                       "Status Report / Particulars of Directors",
//                       "MEMART (Memorandum and Articles of Association)",
//                       "TIN Slip",
//                       "NIN Slip (Managing Director's ID Card)",
//                     ].map((item, index) => (
//                       <View
//                         key={index}
//                         style={styles.documentListItem}
//                       >
//                         <Ionicons
//                           name="checkmark-circle"
//                           size={17}
//                           color="#2563eb"
//                         />

//                         <Text style={styles.documentListText}>
//                           {item}
//                         </Text>
//                       </View>
//                     ))}
//                   </View>

//                   <Text style={styles.instructionText}>
//                     Maximum file size is 25MB.
//                   </Text>

//                   <Text style={styles.footerHint}>
//                     💡 Tip: You can use free websites like ilovepdf.com
//                     or smallpdf.com to merge your files together easily.
//                   </Text>
//                 </View>

//                 <FormField label="Combined Application PDF File *">
//                   <Pressable
//                     onPress={handleFileChange}
//                     style={[
//                       styles.uploadBox,
//                       formData.mergedPdf && styles.uploadBoxSelected,
//                     ]}
//                   >
//                     <Ionicons
//                       name={
//                         formData.mergedPdf
//                           ? "document-text"
//                           : "cloud-upload-outline"
//                       }
//                       size={38}
//                       color={
//                         formData.mergedPdf
//                           ? "#16a34a"
//                           : "#2563eb"
//                       }
//                     />

//                     <Text style={styles.uploadFileText}>
//                       {formData.mergedPdf
//                         ? formData.mergedPdf.name
//                         : "Click here to choose your combined PDF file"}
//                     </Text>

//                     <Text style={styles.uploadFileHint}>
//                       {formData.mergedPdf
//                         ? `${(
//                             (formData.mergedPdf.size || 0) /
//                             (1024 * 1024)
//                           ).toFixed(2)} MB`
//                         : "Supported Format: PDF only (Max size: 25MB)"}
//                     </Text>
//                   </Pressable>

//                   {formData.mergedPdf && (
//                     <Pressable
//                       onPress={() =>
//                         setFormData((prev) => ({
//                           ...prev,
//                           mergedPdf: null,
//                         }))
//                       }
//                       style={styles.removeFileButton}
//                     >
//                       <Ionicons
//                         name="trash-outline"
//                         size={16}
//                         color="#dc2626"
//                       />

//                       <Text style={styles.removeFileText}>
//                         Remove selected file
//                       </Text>
//                     </Pressable>
//                   )}
//                 </FormField>
//               </View>
//             )}

//             {/* ====================================== */}
//             {/* STEP 4: REVIEW                         */}
//             {/* ====================================== */}

//             {currentStep === 4 && (
//               <View>
//                 <SectionTitle title="Review Application Details" />

//                 <View style={styles.successNotice}>
//                   <Text style={styles.successNoticeText}>
//                     Please review all information carefully before
//                     authorization.
//                   </Text>

//                   <Text style={styles.totalChargeText}>
//                     Total charge: {formatCurrency(currentPrice)}
//                   </Text>
//                 </View>

//                 <ReviewSection title="Director & Business Profile Summary">
//                   <ReviewRow
//                     label="Director Name"
//                     value={formData.directorName}
//                   />

//                   <ReviewRow
//                     label="TIN Number"
//                     value={formData.tinNumber}
//                   />

//                   <ReviewRow
//                     label="Date of Birth"
//                     value={formData.dob}
//                   />

//                   <ReviewRow
//                     label="NIN / BVN"
//                     value={`${formData.nin} / ${formData.bvn}`}
//                   />

//                   <ReviewRow
//                     label="Email / Phone"
//                     value={`${formData.email} / ${formData.phone}`}
//                   />

//                   <ReviewRow
//                     label="Business Classification"
//                     value={formData.businessCategory.replace(
//                       "_",
//                       " "
//                     ).toUpperCase()}
//                   />

//                   <ReviewRow
//                     label="Nature of Business"
//                     value={formData.natureOfBusiness}
//                   />

//                   <ReviewRow
//                     label="Company Address"
//                     value={formData.companyAddress}
//                   />
//                 </ReviewSection>

//                 <ReviewSection title="Director Settlement Accounts">
//                   <ReviewRow
//                     label="Bank & Account"
//                     value={`${formData.bankName} - ${formData.accountNumber}`}
//                   />

//                   <ReviewRow
//                     label="Account Holder Mapping"
//                     value={formData.accountName}
//                   />
//                 </ReviewSection>

//                 <ReviewSection title="Document Verification Status">
//                   <ReviewRow
//                     label="Merged File Package"
//                     value={
//                       formData.mergedPdf
//                         ? `Package Loaded (${formData.mergedPdf.name})`
//                         : "Missing File"
//                     }
//                     status={!!formData.mergedPdf}
//                   />
//                 </ReviewSection>
//               </View>
//             )}

//             {/* ====================================== */}
//             {/* STEP NAVIGATION BUTTONS                */}
//             {/* ====================================== */}

//             <View style={styles.actionNavigation}>
//               {currentStep > 1 && (
//                 <Pressable
//                   onPress={handlePrevStep}
//                   style={styles.previousButton}
//                 >
//                   <Ionicons
//                     name="arrow-back"
//                     size={17}
//                     color="#334155"
//                   />

//                   <Text style={styles.previousButtonText}>
//                     Previous Step
//                   </Text>
//                 </Pressable>
//               )}

//               <Pressable
//                 onPress={
//                   currentStep === 4
//                     ? handleFinalSubmit
//                     : handleNextStep
//                 }
//                 disabled={isSubmitting}
//                 style={[
//                   styles.primaryButton,
//                   currentStep === 1 && styles.primaryButtonFull,
//                 ]}
//               >
//                 {isSubmitting ? (
//                   <ActivityIndicator color="#ffffff" />
//                 ) : (
//                   <>
//                     <Text style={styles.primaryButtonText}>
//                       {currentStep === 4
//                         ? "Authorize Payment & Submit"
//                         : "Proceed Next"}
//                     </Text>

//                     <Ionicons
//                       name={
//                         currentStep === 4
//                           ? "checkmark-circle-outline"
//                           : "arrow-forward"
//                       }
//                       size={18}
//                       color="#ffffff"
//                     />
//                   </>
//                 )}
//               </Pressable>
//             </View>
//           </View>
//         </ScrollView>
//       </KeyboardAvoidingView>

//       {/* ====================================== */}
//       {/* CUSTOM ALERT MODAL                     */}
//       {/* ====================================== */}

//       <Modal
//         visible={alertState.visible}
//         transparent
//         animationType="fade"
//         statusBarTranslucent
//         onRequestClose={() => {
//           if (alertState.type !== "loading") {
//             closeAlert();
//           }
//         }}
//       >
//         <View style={styles.modalOverlay}>
//           <View style={styles.alertModal}>
//             {alertState.type === "loading" ? (
//               <ActivityIndicator
//                 size="large"
//                 color="#2563eb"
//                 style={{ marginBottom: 16 }}
//               />
//             ) : (
//               <View
//                 style={[
//                   styles.alertIcon,
//                   alertState.type === "success" &&
//                     styles.alertSuccessIcon,
//                   alertState.type === "error" &&
//                     styles.alertErrorIcon,
//                   alertState.type === "warning" &&
//                     styles.alertWarningIcon,
//                   alertState.type === "confirm" &&
//                     styles.alertConfirmIcon,
//                 ]}
//               >
//                 <Ionicons
//                   name={
//                     alertState.type === "success"
//                       ? "checkmark-circle"
//                       : alertState.type === "error"
//                       ? "close-circle"
//                       : alertState.type === "warning"
//                       ? "alert-circle"
//                       : "help-circle"
//                   }
//                   size={36}
//                   color={
//                     alertState.type === "success"
//                       ? "#16a34a"
//                       : alertState.type === "error"
//                       ? "#dc2626"
//                       : alertState.type === "warning"
//                       ? "#d97706"
//                       : "#2563eb"
//                   }
//                 />
//               </View>
//             )}

//             <Text style={styles.alertTitle}>
//               {alertState.title}
//             </Text>

//             <Text style={styles.alertMessage}>
//               {alertState.message}
//             </Text>

//             {alertState.type !== "loading" && (
//               <View style={styles.alertButtons}>
//                 {alertState.type === "confirm" && (
//                   <Pressable
//                     onPress={handleAlertCancel}
//                     style={styles.alertCancelButton}
//                   >
//                     <Text style={styles.alertCancelText}>
//                       {alertState.cancelText || "Cancel"}
//                     </Text>
//                   </Pressable>
//                 )}

//                 <Pressable
//                   onPress={handleAlertConfirm}
//                   style={styles.alertConfirmButton}
//                 >
//                   <Text style={styles.alertConfirmText}>
//                     {alertState.confirmText ||
//                       (alertState.type === "success"
//                         ? "Continue"
//                         : "Okay")}
//                   </Text>
//                 </Pressable>
//               </View>
//             )}
//           </View>
//         </View>
//       </Modal>
//     </SafeAreaView>
//   );
// }

// // --------------------------------------------------
// // REUSABLE COMPONENTS
// // --------------------------------------------------

// const StepNode = ({
//   step,
//   label,
//   active,
//   complete,
// }: {
//   step: number;
//   label: string;
//   active: boolean;
//   complete: boolean;
// }) => (
//   <View
//     style={[
//       styles.stepNode,
//       !active && !complete && styles.stepNodeInactive,
//     ]}
//   >
//     <View
//       style={[
//         styles.stepCircle,
//         complete
//           ? styles.stepCircleComplete
//           : active
//           ? styles.stepCircleActive
//           : styles.stepCircleInactive,
//       ]}
//     >
//       {complete ? (
//         <Ionicons
//           name="checkmark"
//           size={15}
//           color="#ffffff"
//         />
//       ) : (
//         <Text style={styles.stepCircleText}>{step}</Text>
//       )}
//     </View>

//     <Text style={styles.stepLabel}>{label}</Text>
//   </View>
// );

// const StepLine = ({ active }: { active: boolean }) => (
//   <View
//     style={[
//       styles.stepLine,
//       active && styles.stepLineActive,
//     ]}
//   />
// );

// const SectionTitle = ({ title }: { title: string }) => (
//   <View style={styles.sectionTitleContainer}>
//     <Text style={styles.sectionTitleText}>{title}</Text>
//   </View>
// );

// const FormField = ({
//   label,
//   children,
// }: {
//   label: string;
//   children: React.ReactNode;
// }) => (
//   <View style={styles.formGroup}>
//     <Text style={styles.fieldLabel}>{label}</Text>
//     {children}
//   </View>
// );

// const ReviewSection = ({
//   title,
//   children,
// }: {
//   title: string;
//   children: React.ReactNode;
// }) => (
//   <View style={styles.reviewSection}>
//     <View style={styles.reviewSectionHeader}>
//       <Text style={styles.reviewSectionTitle}>{title}</Text>
//     </View>

//     {children}
//   </View>
// );

// const ReviewRow = ({
//   label,
//   value,
//   status,
// }: {
//   label: string;
//   value: string;
//   status?: boolean;
// }) => (
//   <View style={styles.reviewRow}>
//     <Text style={styles.reviewLabel}>{label}</Text>

//     <Text
//       style={[
//         styles.reviewValue,
//         status === true && styles.reviewSuccess,
//         status === false && styles.reviewError,
//       ]}
//     >
//       {value}
//     </Text>
//   </View>
// );

// // --------------------------------------------------
// // STYLES
// // --------------------------------------------------

// const styles = StyleSheet.create({
//   safeArea: {
//     flex: 1,
//     backgroundColor: "#f8fafc",
//   },

//   scrollContent: {
//     padding: 12,
//     paddingBottom: 40,
//   },

//   mainCard: {
//     width: "100%",
//     maxWidth: 850,
//     alignSelf: "center",
//     backgroundColor: "#ffffff",
//     borderRadius: 16,
//     padding: 16,
//     elevation: 2,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.04,
//     shadowRadius: 10,
//   },

//   brandHeading: {
//     marginBottom: 25,
//   },

//   pageTitle: {
//     fontSize: 26,
//     fontWeight: "800",
//     color: "#0f172a",
//     marginBottom: 6,
//   },

//   pageSubtitle: {
//     fontSize: 14,
//     color: "#64748b",
//     lineHeight: 20,
//     marginBottom: 16,
//   },

//   priceTags: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: 10,
//   },

//   regularBadge: {
//     backgroundColor: "#eff6ff",
//     borderWidth: 1,
//     borderColor: "#bfdbfe",
//     borderRadius: 6,
//     paddingVertical: 6,
//     paddingHorizontal: 12,
//   },

//   regularBadgeText: {
//     fontSize: 12,
//     fontWeight: "700",
//     color: "#1d4ed8",
//   },

//   oilBadge: {
//     backgroundColor: "#fef3c7",
//     borderWidth: 1,
//     borderColor: "#fde68a",
//     borderRadius: 6,
//     paddingVertical: 6,
//     paddingHorizontal: 12,
//   },

//   oilBadgeText: {
//     fontSize: 12,
//     fontWeight: "700",
//     color: "#b45309",
//   },

//   // STEP INDICATOR

//   stepIndicator: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     backgroundColor: "#f8fafc",
//     borderWidth: 1,
//     borderColor: "#e2e8f0",
//     borderRadius: 12,
//     padding: 12,
//     marginBottom: 28,
//   },

//   stepNode: {
//     alignItems: "center",
//     justifyContent: "center",
//     gap: 5,
//     minWidth: 52,
//   },

//   stepNodeInactive: {
//     opacity: 0.45,
//   },

//   stepCircle: {
//     width: 28,
//     height: 28,
//     borderRadius: 14,
//     alignItems: "center",
//     justifyContent: "center",
//   },

//   stepCircleActive: {
//     backgroundColor: "#2563eb",
//   },

//   stepCircleComplete: {
//     backgroundColor: "#16a34a",
//   },

//   stepCircleInactive: {
//     backgroundColor: "#64748b",
//   },

//   stepCircleText: {
//     color: "#ffffff",
//     fontSize: 13,
//     fontWeight: "700",
//   },

//   stepLabel: {
//     fontSize: 10,
//     fontWeight: "600",
//     color: "#334155",
//     textAlign: "center",
//   },

//   stepLine: {
//     flex: 1,
//     height: 2,
//     backgroundColor: "#e2e8f0",
//     marginHorizontal: 5,
//     marginBottom: 15,
//   },

//   stepLineActive: {
//     backgroundColor: "#2563eb",
//   },

//   // SECTIONS

//   sectionTitleContainer: {
//     marginBottom: 20,
//     paddingBottom: 8,
//     borderBottomWidth: 2,
//     borderBottomColor: "#f1f5f9",
//   },

//   sectionTitleText: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#1e293b",
//   },

//   formGroup: {
//     marginBottom: 20,
//   },

//   fieldLabel: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#475569",
//     marginBottom: 6,
//   },

//   input: {
//     minHeight: 46,
//     width: "100%",
//     paddingHorizontal: 12,
//     paddingVertical: 11,
//     borderWidth: 1,
//     borderColor: "#cbd5e1",
//     borderRadius: 8,
//     fontSize: 14,
//     backgroundColor: "#ffffff",
//     color: "#0f172a",
//   },

//   multilineInput: {
//     minHeight: 100,
//   },

//   placeholderText: {
//     color: "#94a3b8",
//   },

// //   dateInput: {
// //     minHeight: 46,
// //     borderWidth: 1,
// //     borderColor: "#cbd5e1",
// //     borderRadius: 8,
// //     paddingHorizontal: 12,
// //     flexDirection: "row",
// //     alignItems: "center",
// //     justifyContent: "space-between",
// //   },

// dateInput: {
//   height: 50,
//   borderWidth: 1,
//   borderColor: "#D1D5DB",
//   borderRadius: 8,
//   paddingHorizontal: 14,
//   justifyContent: "center",
//   backgroundColor: "#FFFFFF",
// },


//   dateInputText: {
//     color: "#0f172a",
//     fontSize: 14,
//   },

//   inputHint: {
//     fontSize: 11,
//     color: "#94a3b8",
//     marginTop: 5,
//     lineHeight: 16,
//   },

//   // BUSINESS CATEGORY

//   categoryContainer: {
//     flexDirection: "row",
//     gap: 10,
//   },

//   categoryOption: {
//     flex: 1,
//     borderWidth: 1,
//     borderColor: "#cbd5e1",
//     backgroundColor: "#ffffff",
//     borderRadius: 8,
//     padding: 12,
//     alignItems: "center",
//   },

//   categorySelected: {
//     backgroundColor: "#2563eb",
//     borderColor: "#2563eb",
//   },

//   categorySelectedOil: {
//     backgroundColor: "#b45309",
//     borderColor: "#b45309",
//   },

//   categoryText: {
//     fontSize: 12,
//     fontWeight: "700",
//     color: "#334155",
//     textAlign: "center",
//   },

//   categoryPrice: {
//     fontSize: 13,
//     fontWeight: "700",
//     color: "#2563eb",
//     marginTop: 5,
//   },

//   categoryTextSelected: {
//     color: "#ffffff",
//   },

//   // NOTICE BOXES

//   warningNotice: {
//     backgroundColor: "#fffbeb",
//     borderWidth: 1,
//     borderColor: "#fef3c7",
//     borderRadius: 8,
//     padding: 12,
//     marginBottom: 16,
//   },

//   warningNoticeText: {
//     color: "#b45309",
//     fontSize: 12,
//     lineHeight: 18,
//   },

//   infoAlert: {
//     padding: 12,
//     backgroundColor: "#f8fafc",
//     borderLeftWidth: 4,
//     borderLeftColor: "#38bdf8",
//     borderTopRightRadius: 8,
//     borderBottomRightRadius: 8,
//     marginBottom: 24,
//   },

//   infoAlertText: {
//     color: "#0369a1",
//     fontSize: 13,
//     fontWeight: "500",
//     lineHeight: 19,
//   },

//   // DOCUMENT INSTRUCTIONS

//   instructionCard: {
//     backgroundColor: "#f8fafc",
//     borderWidth: 1,
//     borderColor: "#cbd5e1",
//     borderStyle: "dashed",
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 24,
//   },

//   instructionTitle: {
//     color: "#1e293b",
//     fontSize: 14,
//     fontWeight: "700",
//     marginBottom: 10,
//   },

//   instructionText: {
//     color: "#475569",
//     fontSize: 13,
//     lineHeight: 20,
//     marginBottom: 10,
//   },

//   documentList: {
//     marginBottom: 12,
//     gap: 8,
//   },

//   documentListItem: {
//     flexDirection: "row",
//     alignItems: "flex-start",
//     gap: 8,
//   },

//   documentListText: {
//     flex: 1,
//     color: "#334155",
//     fontSize: 13,
//     fontWeight: "600",
//     lineHeight: 18,
//   },

//   footerHint: {
//     color: "#64748b",
//     fontSize: 12,
//     fontStyle: "italic",
//     lineHeight: 18,
//   },

//   // FILE UPLOAD

//   uploadBox: {
//     borderWidth: 2,
//     borderStyle: "dashed",
//     borderColor: "#cbd5e1",
//     borderRadius: 12,
//     padding: 24,
//     backgroundColor: "#f8fafc",
//     alignItems: "center",
//     justifyContent: "center",
//     minHeight: 160,
//   },

//   uploadBoxSelected: {
//     backgroundColor: "#f0fdf4",
//     borderColor: "#16a34a",
//     borderStyle: "solid",
//   },

//   uploadFileText: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#1e293b",
//     textAlign: "center",
//     marginTop: 10,
//   },

//   uploadFileHint: {
//     fontSize: 12,
//     color: "#64748b",
//     textAlign: "center",
//     marginTop: 6,
//   },

//   removeFileButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 5,
//     marginTop: 10,
//     alignSelf: "flex-end",
//   },

//   removeFileText: {
//     fontSize: 12,
//     color: "#dc2626",
//     fontWeight: "600",
//   },

//   // REVIEW TABLE

//   successNotice: {
//     padding: 12,
//     backgroundColor: "#f0fdf4",
//     borderWidth: 1,
//     borderColor: "#bbf7d0",
//     borderLeftWidth: 4,
//     borderLeftColor: "#16a34a",
//     borderRadius: 8,
//     marginBottom: 24,
//   },

//   successNoticeText: {
//     color: "#166534",
//     fontSize: 13,
//     lineHeight: 19,
//   },

//   totalChargeText: {
//     color: "#166534",
//     fontSize: 14,
//     fontWeight: "700",
//     marginTop: 8,
//   },

//   reviewSection: {
//     marginBottom: 20,
//     borderWidth: 1,
//     borderColor: "#e2e8f0",
//     borderRadius: 8,
//     overflow: "hidden",
//   },

//   reviewSectionHeader: {
//     backgroundColor: "#f8fafc",
//     padding: 10,
//     borderBottomWidth: 1,
//     borderBottomColor: "#e2e8f0",
//   },

//   reviewSectionTitle: {
//     fontSize: 12,
//     fontWeight: "700",
//     color: "#0f172a",
//     textTransform: "uppercase",
//   },

//   reviewRow: {
//     flexDirection: "row",
//     padding: 10,
//     borderBottomWidth: 1,
//     borderBottomColor: "#f1f5f9",
//     gap: 10,
//   },

//   reviewLabel: {
//     width: "35%",
//     fontSize: 12,
//     fontWeight: "600",
//     color: "#64748b",
//   },

//   reviewValue: {
//     flex: 1,
//     fontSize: 12,
//     color: "#334155",
//     lineHeight: 18,
//   },

//   reviewSuccess: {
//     color: "#16a34a",
//     fontWeight: "700",
//   },

//   reviewError: {
//     color: "#dc2626",
//     fontWeight: "700",
//   },

//   // NAVIGATION BUTTONS

//   actionNavigation: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     gap: 10,
//     marginTop: 25,
//     paddingTop: 20,
//     borderTopWidth: 1,
//     borderTopColor: "#e2e8f0",
//   },

//   previousButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     gap: 6,
//     backgroundColor: "#e2e8f0",
//     paddingVertical: 12,
//     paddingHorizontal: 14,
//     borderRadius: 8,
//   },

//   previousButtonText: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#334155",
//   },

//   primaryButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     gap: 8,
//     backgroundColor: "#2563eb",
//     paddingVertical: 12,
//     paddingHorizontal: 16,
//     borderRadius: 8,
//     marginLeft: "auto",
//     flexShrink: 1,
//   },

//   primaryButtonFull: {
//     width: "100%",
//     marginLeft: 0,
//   },

//   primaryButtonText: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#ffffff",
//     textAlign: "center",
//   },

//   // MODAL ALERTS

//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.45)",
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 20,
//   },

//   alertModal: {
//     width: "100%",
//     maxWidth: 420,
//     backgroundColor: "#ffffff",
//     borderRadius: 16,
//     padding: 24,
//     alignItems: "center",
//   },

//   alertIcon: {
//     width: 64,
//     height: 64,
//     borderRadius: 32,
//     alignItems: "center",
//     justifyContent: "center",
//     marginBottom: 12,
//   },

//   alertSuccessIcon: {
//     backgroundColor: "#f0fdf4",
//   },

//   alertErrorIcon: {
//     backgroundColor: "#fef2f2",
//   },

//   alertWarningIcon: {
//     backgroundColor: "#fffbeb",
//   },

//   alertConfirmIcon: {
//     backgroundColor: "#eff6ff",
//   },

//   alertTitle: {
//     fontSize: 19,
//     fontWeight: "700",
//     color: "#111827",
//     textAlign: "center",
//     marginBottom: 8,
//   },

//   alertMessage: {
//     fontSize: 14,
//     lineHeight: 21,
//     color: "#64748b",
//     textAlign: "center",
//   },

//   alertButtons: {
//     flexDirection: "row",
//     justifyContent: "center",
//     gap: 10,
//     width: "100%",
//     marginTop: 22,
//   },

//   alertCancelButton: {
//     flex: 1,
//     backgroundColor: "#f1f5f9",
//     paddingVertical: 12,
//     borderRadius: 8,
//     alignItems: "center",
//   },

//   alertCancelText: {
//     color: "#475569",
//     fontWeight: "600",
//   },

//   alertConfirmButton: {
//     flex: 1,
//     backgroundColor: "#2563eb",
//     paddingVertical: 12,
//     borderRadius: 8,
//     alignItems: "center",
//   },

//   alertConfirmText: {
//     color: "#ffffff",
//     fontWeight: "600",
//     textAlign: "center",
//   },
  
// });





import React, { useState } from "react";
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TextInput,
  Pressable,
  Modal,
  Platform,
  StyleSheet,
  KeyboardAvoidingView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useApp } from "@/context/AppContext";
import { useRouter } from "expo-router";

// --------------------------------------------------
// TYPES
// --------------------------------------------------

type Step = 1 | 2 | 3 | 4;

type ScumlDocument = DocumentPicker.DocumentPickerAsset;

type FormDataType = {
  directorName: string;
  tinNumber: string;
  dob: string;
  nin: string;
  bvn: string;
  email: string;
  phone: string;
  companyAddress: string;
  businessCategory: "regular" | "oil_gas";
  natureOfBusiness: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  mergedPdf: ScumlDocument | null;
};

type AlertType = "success" | "error" | "warning" | "confirm" | "loading";

type AlertState = {
  visible: boolean;
  type: AlertType;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
};

// --------------------------------------------------
// DATE HELPERS (local-time safe, no UTC shifting)
// --------------------------------------------------

const DEFAULT_DOB = new Date(1990, 0, 1);

const formatDateToString = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const parseDateString = (value: string): Date => {
  if (!value) return DEFAULT_DOB;

  const parts = value.split("-").map(Number);

  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return DEFAULT_DOB;
  }

  const [year, month, day] = parts;
  return new Date(year, month - 1, day);
};

const INITIAL_FORM_DATA: FormDataType = {
  directorName: "",
  tinNumber: "",
  dob: "",
  nin: "",
  bvn: "",
  email: "",
  phone: "",
  companyAddress: "",
  businessCategory: "regular",
  natureOfBusiness: "",
  bankName: "",
  accountNumber: "",
  accountName: "",
  mergedPdf: null,
};

// --------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------

export default function ScumlRegistrationPage() {
  const { api_url, user, fetchUserProfileById, prices } = useApp();
const router = useRouter();
  // --------------------------------------------------
  // PRICING
  // --------------------------------------------------

  const regularSCUMLPriceItem = prices?.find(
    (p: any) => String(p.id) === "26"
  );

  const oilandgasSCUMLPriceItem = prices?.find(
    (p: any) => String(p.id) === "27"
  );

  const BASE_PRICE_REGULAR = Number(regularSCUMLPriceItem?.price || 0);

  const BASE_PRICE_OIL_GAS = Number(oilandgasSCUMLPriceItem?.price || 0);

  // --------------------------------------------------
  // STEP STATE
  // --------------------------------------------------

  const [currentStep, setCurrentStep] = useState<Step>(1);

  // --------------------------------------------------
  // FORM STATE
  // --------------------------------------------------

  const [formData, setFormData] = useState<FormDataType>(INITIAL_FORM_DATA);

  const [isSubmitting, setIsSubmitting] = useState(false);

  // --------------------------------------------------
  // DATE PICKER STATE
  // --------------------------------------------------

  const [showDatePicker, setShowDatePicker] = useState(false);
  // Temporary value used by the iOS spinner until the user taps "Done"
  const [tempDate, setTempDate] = useState<Date>(DEFAULT_DOB);

  // --------------------------------------------------
  // CUSTOM ALERT STATE
  // --------------------------------------------------

  const [alertState, setAlertState] = useState<AlertState>({
    visible: false,
    type: "error",
    title: "",
    message: "",
  });

  // --------------------------------------------------
  // CURRENT PRICE
  // --------------------------------------------------

  const currentPrice =
    formData.businessCategory === "oil_gas"
      ? BASE_PRICE_OIL_GAS
      : BASE_PRICE_REGULAR;

  const formatCurrency = (amount: number) =>
    `₦${Number(amount || 0).toLocaleString("en-NG", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })}`;

  // --------------------------------------------------
  // FORM INPUT HANDLERS
  // --------------------------------------------------

  const handleInputChange = (name: keyof FormDataType, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleNumericChange = (
    name: keyof FormDataType,
    value: string,
    maxLength: number
  ) => {
    const cleanValue = value.replace(/\D/g, "").slice(0, maxLength);

    setFormData((prev) => ({
      ...prev,
      [name]: cleanValue,
    }));
  };

  // --------------------------------------------------
  // CUSTOM ALERT FUNCTIONS
  // --------------------------------------------------

  const showCustomAlert = (
    type: AlertType,
    title: string,
    message: string,
    options?: {
      confirmText?: string;
      cancelText?: string;
      onConfirm?: () => void;
      onCancel?: () => void;
    }
  ) => {
    setAlertState({
      visible: true,
      type,
      title,
      message,
      confirmText: options?.confirmText,
      cancelText: options?.cancelText,
      onConfirm: options?.onConfirm,
      onCancel: options?.onCancel,
    });
  };

  const closeAlert = () => {
    setAlertState((prev) => ({
      ...prev,
      visible: false,
    }));
  };

  const handleAlertConfirm = () => {
    const callback = alertState.onConfirm;
    closeAlert();

    if (callback) {
      callback();
    }
  };

  const handleAlertCancel = () => {
    const callback = alertState.onCancel;
    closeAlert();

    if (callback) {
      callback();
    }
  };

  // --------------------------------------------------
  // STEP 1 VALIDATION
  // --------------------------------------------------

  const validateStep1 = () => {
    if (
      !formData.directorName.trim() ||
      !formData.tinNumber.trim() ||
      !formData.dob.trim() ||
      !formData.email.trim() ||
      !formData.nin.trim() ||
      !formData.bvn.trim() ||
      !formData.phone.trim() ||
      !formData.companyAddress.trim() ||
      !formData.natureOfBusiness.trim()
    ) {
      showCustomAlert(
        "error",
        "Missing Details",
        "Please complete all Director and Corporate Information fields."
      );

      return false;
    }

    if (formData.nin.length !== 11) {
      showCustomAlert(
        "error",
        "Invalid NIN",
        "The NIN must contain exactly 11 numeric digits."
      );

      return false;
    }

    if (formData.bvn.length !== 11) {
      showCustomAlert(
        "error",
        "Invalid BVN",
        "The BVN must contain exactly 11 numeric digits."
      );

      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(formData.email.trim())) {
      showCustomAlert(
        "error",
        "Invalid Email",
        "Please enter a valid email address."
      );

      return false;
    }

    return true;
  };

  // --------------------------------------------------
  // STEP 2 VALIDATION
  // --------------------------------------------------

  const validateStep2 = () => {
    if (
      !formData.bankName.trim() ||
      !formData.accountNumber.trim() ||
      !formData.accountName.trim()
    ) {
      showCustomAlert(
        "error",
        "Missing Bank Details",
        "Please complete all bank account information fields."
      );

      return false;
    }

    if (formData.accountNumber.length !== 10) {
      showCustomAlert(
        "error",
        "Invalid Account Number",
        "The account number must contain exactly 10 numeric digits."
      );

      return false;
    }

    return true;
  };

  // --------------------------------------------------
  // STEP 3 VALIDATION
  // --------------------------------------------------

  const validateStep3 = () => {
    if (!formData.mergedPdf) {
      showCustomAlert(
        "error",
        "Document Required",
        "Please upload your combined SCUML registration PDF."
      );

      return false;
    }

    return true;
  };

  // --------------------------------------------------
  // STEP NAVIGATION
  // --------------------------------------------------

  const handleNextStep = () => {
    if (currentStep === 1 && !validateStep1()) {
      return;
    }

    if (currentStep === 2 && !validateStep2()) {
      return;
    }

    if (currentStep === 3 && !validateStep3()) {
      return;
    }

    if (currentStep < 4) {
      setCurrentStep((prev) => (prev + 1) as Step);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as Step);
    }
  };

  // --------------------------------------------------
  // DATE OF BIRTH PICKER
  // --------------------------------------------------

  const openDatePicker = () => {
    setTempDate(parseDateString(formData.dob));
    setShowDatePicker(true);
  };

  // Android: native dialog, fires once with "set" or "dismissed"
  const handleAndroidDateChange = (event: any, date?: Date) => {
    setShowDatePicker(false);

    if (event?.type === "set" && date) {
      handleInputChange("dob", formatDateToString(date));
    }
  };

  // iOS: spinner updates a temporary value; applied when "Done" is tapped
  const handleIosDateChange = (_event: any, date?: Date) => {
    if (date) {
      setTempDate(date);
    }
  };

  const confirmIosDate = () => {
    handleInputChange("dob", formatDateToString(tempDate));
    setShowDatePicker(false);
  };

  const cancelIosDate = () => {
    setShowDatePicker(false);
  };

  // --------------------------------------------------
  // PDF UPLOAD
  // --------------------------------------------------

  const handleFileChange = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        multiple: false,
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        return;
      }

      const file = result.assets[0];

      const fileName = file.name || "";
      const mimeType = file.mimeType || "";

      const isPdf =
        mimeType === "application/pdf" ||
        fileName.toLowerCase().endsWith(".pdf");

      if (!isPdf) {
        showCustomAlert(
          "error",
          "Invalid Format",
          "Please upload a PDF file only."
        );

        return;
      }

      // Preserves the original 30MB upload threshold.
      // The original UI message states 25MB.
      const maxAllowedSize = 30 * 1024 * 1024;

      if (file.size && file.size > maxAllowedSize) {
        showCustomAlert(
          "error",
          "File Too Large",
          "This PDF exceeds the 25MB limit. Please compress it before uploading."
        );

        return;
      }

      setFormData((prev) => ({
        ...prev,
        mergedPdf: file,
      }));
    } catch (error) {
      console.error("SCUML document selection error:", error);

      showCustomAlert(
        "error",
        "Upload Error",
        "Unable to select the PDF document. Please try again."
      );
    }
  };

  // --------------------------------------------------
  // FINAL SUBMISSION
  // --------------------------------------------------

  const handleFinalSubmit = () => {
    if (!validateStep1() || !validateStep2() || !validateStep3()) {
      return;
    }

    showCustomAlert(
      "confirm",
      "Confirm Registration",
      `You are about to submit your application. A fee of ${formatCurrency(
        currentPrice
      )} will be deducted from your wallet balance.`,
      {
        confirmText: "Yes, Submit & Pay",
        cancelText: "Cancel",
        onConfirm: () => {
          submitApplication();
        },
      }
    );
  };

  // --------------------------------------------------
  // BACKEND SUBMISSION
  // --------------------------------------------------

  const submitApplication = async () => {
    if (isSubmitting) {
      return;
    }

    try {
      setIsSubmitting(true);

      showCustomAlert(
        "loading",
        "Submitting Your Application...",
        "Please wait while we upload your document and process your payment. Do not close this page."
      );

      const uploadData = new FormData();

      // User identification
      uploadData.append("userId", String(user?.id ?? ""));

      // Director information
      uploadData.append("directorName", formData.directorName);
      uploadData.append("tinNumber", formData.tinNumber);
      uploadData.append("dob", formData.dob);
      uploadData.append("email", formData.email);
      uploadData.append("phone", formData.phone);
      uploadData.append("nin", formData.nin);
      uploadData.append("bvn", formData.bvn);

      // Business information
      uploadData.append("businessCategory", formData.businessCategory);
      uploadData.append("companyAddress", formData.companyAddress);
      uploadData.append("natureOfBusiness", formData.natureOfBusiness);

      // Bank information
      uploadData.append("bankName", formData.bankName);
      uploadData.append("accountNumber", formData.accountNumber);
      uploadData.append("accountName", formData.accountName);

      // --------------------------------------------------
      // PDF UPLOAD
      // --------------------------------------------------

      if (formData.mergedPdf) {
        if (Platform.OS === "web") {
          // WEB
          let fileToUpload: any = (formData.mergedPdf as any).file;

          if (!fileToUpload) {
            const fileResponse = await fetch(formData.mergedPdf.uri);
            fileToUpload = await fileResponse.blob();
          }

          uploadData.append(
            "scuml_document",
            fileToUpload,
            formData.mergedPdf.name || "scuml_registration.pdf"
          );
        } else {
          // IOS / ANDROID
          uploadData.append("scuml_document", {
            uri: formData.mergedPdf.uri,
            name: formData.mergedPdf.name || "scuml_registration.pdf",
            type: formData.mergedPdf.mimeType || "application/pdf",
          } as any);
        }
      }

      // --------------------------------------------------
      // API REQUEST
      // --------------------------------------------------

      const response = await fetch(`${api_url}/register_scuml.php`, {
        method: "POST",
        body: uploadData,
        // Do not manually set Content-Type.
        // Multipart boundary is handled automatically.
      });

      const responseText = await response.text();

      let data: any;

      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error("The server returned an invalid response.");
      }

      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }

      // --------------------------------------------------
      // SUCCESS
      // --------------------------------------------------

      if (data.success) {
        setIsSubmitting(false);

        showCustomAlert(
          "success",
          "Submission Successful!",
          data.message ||
            "Your application has been received. You can check the progress in your service history.",
          {
            confirmText: "Continue",
            onConfirm: async () => {
              // Reset form
              setFormData(INITIAL_FORM_DATA);

              // Reset to step 1
              setCurrentStep(1);
               router.replace(
                  "/(tabs)/home" as any
                );

              // Refresh dashboard profile
              if (typeof fetchUserProfileById === "function") {
                try {
                  await fetchUserProfileById();
                } catch (error) {
                  console.error("Profile refresh error:", error);
                }
              }
            },
          }
        );
      } else {
        // --------------------------------------------------
        // BACKEND ERROR
        // --------------------------------------------------

        setIsSubmitting(false);

        showCustomAlert(
          "error",
          "Submission Failed",
          data.error ||
            "Something went wrong while processing your request. Please try again."
        );
      }
    } catch (error) {
      console.error("SCUML registration submission error:", error);

      setIsSubmitting(false);

      showCustomAlert(
        "error",
        "Connection Error",
        "Could not connect to the server. Please check your internet connection and try again."
      );
    }
  };

  // --------------------------------------------------
  // DATE FIELD RENDERER
  // --------------------------------------------------

  const renderDateOfBirthField = () => {
    // WEB: native HTML date input (the RN datetimepicker is not supported on web)
    if (Platform.OS === "web") {
      return React.createElement("input", {
        type: "date",
        value: formData.dob,
        max: formatDateToString(new Date()),
        onChange: (e: any) => handleInputChange("dob", e.target.value),
        style: {
          height: 50,
          width: "100%",
          boxSizing: "border-box",
          border: "1px solid #cbd5e1",
          borderRadius: 8,
          padding: "0 12px",
          fontSize: 14,
          color: formData.dob ? "#0f172a" : "#94a3b8",
          backgroundColor: "#ffffff",
          outline: "none",
        },
      });
    }

    return (
      <>
        <Pressable onPress={openDatePicker} style={styles.dateInput}>
          <Text
            style={[
              styles.dateInputText,
              !formData.dob && styles.placeholderText,
            ]}
          >
            {formData.dob || "Select Date of Birth"}
          </Text>

          <Ionicons name="calendar-outline" size={20} color="#64748b" />
        </Pressable>

        {/* ANDROID: native dialog */}
        {Platform.OS === "android" && showDatePicker && (
          <DateTimePicker
            value={parseDateString(formData.dob)}
            mode="date"
            display="default"
            maximumDate={new Date()}
            onChange={handleAndroidDateChange}
          />
        )}

        {/* IOS: spinner inside a bottom sheet with Cancel / Done */}
        {Platform.OS === "ios" && (
          <Modal
            visible={showDatePicker}
            transparent
            animationType="slide"
            onRequestClose={cancelIosDate}
          >
            <View style={styles.dateModalOverlay}>
              <Pressable
                style={styles.dateModalBackdrop}
                onPress={cancelIosDate}
              />

              <View style={styles.dateModalSheet}>
                <View style={styles.dateModalHeader}>
                  <Pressable onPress={cancelIosDate} hitSlop={10}>
                    <Text style={styles.dateModalCancel}>Cancel</Text>
                  </Pressable>

                  <Text style={styles.dateModalTitle}>Date of Birth</Text>

                  <Pressable onPress={confirmIosDate} hitSlop={10}>
                    <Text style={styles.dateModalDone}>Done</Text>
                  </Pressable>
                </View>

                <DateTimePicker
                  value={tempDate}
                  mode="date"
                  display="spinner"
                  maximumDate={new Date()}
                  onChange={handleIosDateChange}
                  style={styles.iosPicker}
                  textColor="#0f172a"
                />
              </View>
            </View>
          </Modal>
        )}
      </>
    );
  };

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.mainCard}>
            {/* HEADER */}

            <View style={styles.brandHeading}>
              <Text style={styles.pageTitle}>SCUML Registration</Text>

              <Text style={styles.pageSubtitle}>
                Special Control Unit against Money Laundering Secure
                Validation Portal
              </Text>

              <View style={styles.priceTags}>
                <View style={styles.regularBadge}>
                  <Text style={styles.regularBadgeText}>
                    Regular: {formatCurrency(BASE_PRICE_REGULAR)}
                  </Text>
                </View>

                <View style={styles.oilBadge}>
                  <Text style={styles.oilBadgeText}>
                    Oil & Gas: {formatCurrency(BASE_PRICE_OIL_GAS)}
                  </Text>
                </View>
              </View>
            </View>

            {/* STEP INDICATOR */}

            <View style={styles.stepIndicator}>
              <StepNode
                step={1}
                label="Director Info"
                active={currentStep >= 1}
                complete={currentStep > 1}
              />

              <StepLine active={currentStep > 1} />

              <StepNode
                step={2}
                label="Bank Details"
                active={currentStep >= 2}
                complete={currentStep > 2}
              />

              <StepLine active={currentStep > 2} />

              <StepNode
                step={3}
                label="Documents"
                active={currentStep >= 3}
                complete={currentStep > 3}
              />

              <StepLine active={currentStep > 3} />

              <StepNode
                step={4}
                label="Review"
                active={currentStep === 4}
                complete={false}
              />
            </View>

            {/* ====================================== */}
            {/* STEP 1: DIRECTOR INFO                  */}
            {/* ====================================== */}

            {currentStep === 1 && (
              <View>
                <SectionTitle title="Director & Corporate Information" />

                <FormField label="Director Full Name *">
                  <TextInput
                    style={styles.input}
                    placeholder="John Doe"
                    placeholderTextColor="#94a3b8"
                    value={formData.directorName}
                    onChangeText={(value) =>
                      handleInputChange("directorName", value)
                    }
                  />
                </FormField>

                <FormField label="TIN Number *">
                  <TextInput
                    style={styles.input}
                    placeholder="Corporate TIN Number"
                    placeholderTextColor="#94a3b8"
                    value={formData.tinNumber}
                    onChangeText={(value) =>
                      handleInputChange("tinNumber", value)
                    }
                  />
                </FormField>

                <FormField label="Date of Birth *">
                  {renderDateOfBirthField()}
                </FormField>

                <FormField label="Email Address *">
                  <TextInput
                    style={styles.input}
                    placeholder="director@company.com"
                    placeholderTextColor="#94a3b8"
                    value={formData.email}
                    onChangeText={(value) =>
                      handleInputChange("email", value)
                    }
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </FormField>

                <FormField label="NIN (11 digits) *">
                  <TextInput
                    style={styles.input}
                    placeholder="National Identity Number"
                    placeholderTextColor="#94a3b8"
                    value={formData.nin}
                    onChangeText={(value) =>
                      handleNumericChange("nin", value, 11)
                    }
                    keyboardType="numeric"
                    maxLength={11}
                  />
                </FormField>

                <FormField label="BVN (11 digits) *">
                  <TextInput
                    style={styles.input}
                    placeholder="Bank Verification Number"
                    placeholderTextColor="#94a3b8"
                    value={formData.bvn}
                    onChangeText={(value) =>
                      handleNumericChange("bvn", value, 11)
                    }
                    keyboardType="numeric"
                    maxLength={11}
                  />
                </FormField>

                <FormField label="Phone Number *">
                  <TextInput
                    style={styles.input}
                    placeholder="080XXXXXXXX"
                    placeholderTextColor="#94a3b8"
                    value={formData.phone}
                    onChangeText={(value) =>
                      handleInputChange("phone", value)
                    }
                    keyboardType="phone-pad"
                  />
                </FormField>

                {/* BUSINESS CATEGORY */}

                <FormField label="Business Category *">
                  <View style={styles.categoryContainer}>
                    <Pressable
                      onPress={() =>
                        handleInputChange("businessCategory", "regular")
                      }
                      style={[
                        styles.categoryOption,
                        formData.businessCategory === "regular" &&
                          styles.categorySelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.categoryText,
                          formData.businessCategory === "regular" &&
                            styles.categoryTextSelected,
                        ]}
                      >
                        Regular Business
                      </Text>

                      <Text
                        style={[
                          styles.categoryPrice,
                          formData.businessCategory === "regular" &&
                            styles.categoryTextSelected,
                        ]}
                      >
                        {formatCurrency(BASE_PRICE_REGULAR)}
                      </Text>
                    </Pressable>

                    <Pressable
                      onPress={() =>
                        handleInputChange("businessCategory", "oil_gas")
                      }
                      style={[
                        styles.categoryOption,
                        formData.businessCategory === "oil_gas" &&
                          styles.categorySelectedOil,
                      ]}
                    >
                      <Text
                        style={[
                          styles.categoryText,
                          formData.businessCategory === "oil_gas" &&
                            styles.categoryTextSelected,
                        ]}
                      >
                        Oil & Gas
                      </Text>

                      <Text
                        style={[
                          styles.categoryPrice,
                          formData.businessCategory === "oil_gas" &&
                            styles.categoryTextSelected,
                        ]}
                      >
                        {formatCurrency(BASE_PRICE_OIL_GAS)}
                      </Text>
                    </Pressable>
                  </View>

                  <Text style={styles.inputHint}>
                    Oil & Gas businesses are subject to different
                    regulatory tariffs.
                  </Text>
                </FormField>

                {/* IDENTITY NOTICE */}

                <View style={styles.warningNotice}>
                  <Text style={styles.warningNoticeText}>
                    ⚠️ Important Notice for NIN & BVN: Ensure that the
                    details provided match the official identity records
                    of the managing director.
                  </Text>
                </View>

                <FormField label="Company Address *">
                  <TextInput
                    style={styles.input}
                    placeholder="Full physical operating corporate base address"
                    placeholderTextColor="#94a3b8"
                    value={formData.companyAddress}
                    onChangeText={(value) =>
                      handleInputChange("companyAddress", value)
                    }
                  />
                </FormField>

                <FormField label="Nature of Business *">
                  <TextInput
                    style={[styles.input, styles.multilineInput]}
                    placeholder="Describe specific operating parameters of corporate activities..."
                    placeholderTextColor="#94a3b8"
                    value={formData.natureOfBusiness}
                    onChangeText={(value) =>
                      handleInputChange("natureOfBusiness", value)
                    }
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                  />
                </FormField>
              </View>
            )}

            {/* ====================================== */}
            {/* STEP 2: BANK DETAILS                   */}
            {/* ====================================== */}

            {currentStep === 2 && (
              <View>
                <SectionTitle title="Director Bank Account Details" />

                <View style={styles.infoAlert}>
                  <Text style={styles.infoAlertText}>
                    Note: Please ensure the bank details provided belong
                    to a director of the company.
                  </Text>
                </View>

                <FormField label="Bank Name *">
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. Zenith Bank, GTBank"
                    placeholderTextColor="#94a3b8"
                    value={formData.bankName}
                    onChangeText={(value) =>
                      handleInputChange("bankName", value)
                    }
                  />
                </FormField>

                <FormField label="Account Number (10 digits) *">
                  <TextInput
                    style={styles.input}
                    placeholder="0123456789"
                    placeholderTextColor="#94a3b8"
                    value={formData.accountNumber}
                    onChangeText={(value) =>
                      handleNumericChange("accountNumber", value, 10)
                    }
                    keyboardType="numeric"
                    maxLength={10}
                  />
                </FormField>

                <FormField label="Account Name *">
                  <TextInput
                    style={styles.input}
                    placeholder="Must match Director Profile Name"
                    placeholderTextColor="#94a3b8"
                    value={formData.accountName}
                    onChangeText={(value) =>
                      handleInputChange("accountName", value)
                    }
                    autoCapitalize="words"
                  />
                </FormField>
              </View>
            )}

            {/* ====================================== */}
            {/* STEP 3: DOCUMENT UPLOAD                */}
            {/* ====================================== */}

            {currentStep === 3 && (
              <View>
                <SectionTitle title="Upload Registration Documents" />

                <View style={styles.instructionCard}>
                  <Text style={styles.instructionTitle}>
                    📋 Instructions for Document Upload:
                  </Text>

                  <Text style={styles.instructionText}>
                    To avoid server errors and secure your upload,
                    please merge all required documents into ONE single
                    PDF file before uploading.
                  </Text>

                  <View style={styles.documentList}>
                    {[
                      "CAC Certificate",
                      "Status Report / Particulars of Directors",
                      "MEMART (Memorandum and Articles of Association)",
                      "TIN Slip",
                      "NIN Slip (Managing Director's ID Card)",
                    ].map((item, index) => (
                      <View key={index} style={styles.documentListItem}>
                        <Ionicons
                          name="checkmark-circle"
                          size={17}
                          color="#2563eb"
                        />

                        <Text style={styles.documentListText}>{item}</Text>
                      </View>
                    ))}
                  </View>

                  <Text style={styles.instructionText}>
                    Maximum file size is 25MB.
                  </Text>

                  <Text style={styles.footerHint}>
                    💡 Tip: You can use free websites like ilovepdf.com
                    or smallpdf.com to merge your files together easily.
                  </Text>
                </View>

                <FormField label="Combined Application PDF File *">
                  <Pressable
                    onPress={handleFileChange}
                    style={[
                      styles.uploadBox,
                      formData.mergedPdf && styles.uploadBoxSelected,
                    ]}
                  >
                    <Ionicons
                      name={
                        formData.mergedPdf
                          ? "document-text"
                          : "cloud-upload-outline"
                      }
                      size={38}
                      color={formData.mergedPdf ? "#16a34a" : "#2563eb"}
                    />

                    <Text style={styles.uploadFileText}>
                      {formData.mergedPdf
                        ? formData.mergedPdf.name
                        : "Click here to choose your combined PDF file"}
                    </Text>

                    <Text style={styles.uploadFileHint}>
                      {formData.mergedPdf
                        ? `${(
                            (formData.mergedPdf.size || 0) /
                            (1024 * 1024)
                          ).toFixed(2)} MB`
                        : "Supported Format: PDF only (Max size: 25MB)"}
                    </Text>
                  </Pressable>

                  {formData.mergedPdf && (
                    <Pressable
                      onPress={() =>
                        setFormData((prev) => ({
                          ...prev,
                          mergedPdf: null,
                        }))
                      }
                      style={styles.removeFileButton}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={16}
                        color="#dc2626"
                      />

                      <Text style={styles.removeFileText}>
                        Remove selected file
                      </Text>
                    </Pressable>
                  )}
                </FormField>
              </View>
            )}

            {/* ====================================== */}
            {/* STEP 4: REVIEW                         */}
            {/* ====================================== */}

            {currentStep === 4 && (
              <View>
                <SectionTitle title="Review Application Details" />

                <View style={styles.successNotice}>
                  <Text style={styles.successNoticeText}>
                    Please review all information carefully before
                    authorization.
                  </Text>

                  <Text style={styles.totalChargeText}>
                    Total charge: {formatCurrency(currentPrice)}
                  </Text>
                </View>

                <ReviewSection title="Director & Business Profile Summary">
                  <ReviewRow
                    label="Director Name"
                    value={formData.directorName}
                  />

                  <ReviewRow
                    label="TIN Number"
                    value={formData.tinNumber}
                  />

                  <ReviewRow label="Date of Birth" value={formData.dob} />

                  <ReviewRow
                    label="NIN / BVN"
                    value={`${formData.nin} / ${formData.bvn}`}
                  />

                  <ReviewRow
                    label="Email / Phone"
                    value={`${formData.email} / ${formData.phone}`}
                  />

                  <ReviewRow
                    label="Business Classification"
                    value={formData.businessCategory
                      .replace("_", " ")
                      .toUpperCase()}
                  />

                  <ReviewRow
                    label="Nature of Business"
                    value={formData.natureOfBusiness}
                  />

                  <ReviewRow
                    label="Company Address"
                    value={formData.companyAddress}
                  />
                </ReviewSection>

                <ReviewSection title="Director Settlement Accounts">
                  <ReviewRow
                    label="Bank & Account"
                    value={`${formData.bankName} - ${formData.accountNumber}`}
                  />

                  <ReviewRow
                    label="Account Holder Mapping"
                    value={formData.accountName}
                  />
                </ReviewSection>

                <ReviewSection title="Document Verification Status">
                  <ReviewRow
                    label="Merged File Package"
                    value={
                      formData.mergedPdf
                        ? `Package Loaded (${formData.mergedPdf.name})`
                        : "Missing File"
                    }
                    status={!!formData.mergedPdf}
                  />
                </ReviewSection>
              </View>
            )}

            {/* ====================================== */}
            {/* STEP NAVIGATION BUTTONS                */}
            {/* ====================================== */}

            <View style={styles.actionNavigation}>
              {currentStep > 1 && (
                <Pressable
                  onPress={handlePrevStep}
                  style={styles.previousButton}
                >
                  <Ionicons name="arrow-back" size={17} color="#334155" />

                  <Text style={styles.previousButtonText}>
                    Previous Step
                  </Text>
                </Pressable>
              )}

              <Pressable
                onPress={
                  currentStep === 4 ? handleFinalSubmit : handleNextStep
                }
                disabled={isSubmitting}
                style={[
                  styles.primaryButton,
                  currentStep === 1 && styles.primaryButtonFull,
                ]}
              >
                {isSubmitting ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <>
                    <Text style={styles.primaryButtonText}>
                      {currentStep === 4
                        ? "Authorize Payment & Submit"
                        : "Proceed Next"}
                    </Text>

                    <Ionicons
                      name={
                        currentStep === 4
                          ? "checkmark-circle-outline"
                          : "arrow-forward"
                      }
                      size={18}
                      color="#ffffff"
                    />
                  </>
                )}
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* ====================================== */}
      {/* CUSTOM ALERT MODAL                     */}
      {/* ====================================== */}

      <Modal
        visible={alertState.visible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => {
          if (alertState.type !== "loading") {
            closeAlert();
          }
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.alertModal}>
            {alertState.type === "loading" ? (
              <ActivityIndicator
                size="large"
                color="#2563eb"
                style={{ marginBottom: 16 }}
              />
            ) : (
              <View
                style={[
                  styles.alertIcon,
                  alertState.type === "success" && styles.alertSuccessIcon,
                  alertState.type === "error" && styles.alertErrorIcon,
                  alertState.type === "warning" && styles.alertWarningIcon,
                  alertState.type === "confirm" && styles.alertConfirmIcon,
                ]}
              >
                <Ionicons
                  name={
                    alertState.type === "success"
                      ? "checkmark-circle"
                      : alertState.type === "error"
                      ? "close-circle"
                      : alertState.type === "warning"
                      ? "alert-circle"
                      : "help-circle"
                  }
                  size={36}
                  color={
                    alertState.type === "success"
                      ? "#16a34a"
                      : alertState.type === "error"
                      ? "#dc2626"
                      : alertState.type === "warning"
                      ? "#d97706"
                      : "#2563eb"
                  }
                />
              </View>
            )}

            <Text style={styles.alertTitle}>{alertState.title}</Text>

            <Text style={styles.alertMessage}>{alertState.message}</Text>

            {alertState.type !== "loading" && (
              <View style={styles.alertButtons}>
                {alertState.type === "confirm" && (
                  <Pressable
                    onPress={handleAlertCancel}
                    style={styles.alertCancelButton}
                  >
                    <Text style={styles.alertCancelText}>
                      {alertState.cancelText || "Cancel"}
                    </Text>
                  </Pressable>
                )}

                <Pressable
                  onPress={handleAlertConfirm}
                  style={styles.alertConfirmButton}
                >
                  <Text style={styles.alertConfirmText}>
                    {alertState.confirmText ||
                      (alertState.type === "success" ? "Continue" : "Okay")}
                  </Text>
                </Pressable>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// --------------------------------------------------
// REUSABLE COMPONENTS
// --------------------------------------------------

const StepNode = ({
  step,
  label,
  active,
  complete,
}: {
  step: number;
  label: string;
  active: boolean;
  complete: boolean;
}) => (
  <View
    style={[
      styles.stepNode,
      !active && !complete && styles.stepNodeInactive,
    ]}
  >
    <View
      style={[
        styles.stepCircle,
        complete
          ? styles.stepCircleComplete
          : active
          ? styles.stepCircleActive
          : styles.stepCircleInactive,
      ]}
    >
      {complete ? (
        <Ionicons name="checkmark" size={15} color="#ffffff" />
      ) : (
        <Text style={styles.stepCircleText}>{step}</Text>
      )}
    </View>

    <Text style={styles.stepLabel}>{label}</Text>
  </View>
);

const StepLine = ({ active }: { active: boolean }) => (
  <View style={[styles.stepLine, active && styles.stepLineActive]} />
);

const SectionTitle = ({ title }: { title: string }) => (
  <View style={styles.sectionTitleContainer}>
    <Text style={styles.sectionTitleText}>{title}</Text>
  </View>
);

const FormField = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <View style={styles.formGroup}>
    <Text style={styles.fieldLabel}>{label}</Text>
    {children}
  </View>
);

const ReviewSection = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <View style={styles.reviewSection}>
    <View style={styles.reviewSectionHeader}>
      <Text style={styles.reviewSectionTitle}>{title}</Text>
    </View>

    {children}
  </View>
);

const ReviewRow = ({
  label,
  value,
  status,
}: {
  label: string;
  value: string;
  status?: boolean;
}) => (
  <View style={styles.reviewRow}>
    <Text style={styles.reviewLabel}>{label}</Text>

    <Text
      style={[
        styles.reviewValue,
        status === true && styles.reviewSuccess,
        status === false && styles.reviewError,
      ]}
    >
      {value}
    </Text>
  </View>
);

// --------------------------------------------------
// STYLES
// --------------------------------------------------

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },

  scrollContent: {
    padding: 12,
    paddingBottom: 40,
    paddingTop:40
  },

  mainCard: {
    width: "100%",
    maxWidth: 850,
    alignSelf: "center",
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 16,
    // elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
  },

  brandHeading: {
    marginBottom: 25,
  },

  pageTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: "#2563eb",
    marginBottom: 6,
  },

  pageSubtitle: {
    fontSize: 14,
    color: "#64748b",
    lineHeight: 20,
    marginBottom: 16,
  },

  priceTags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },

  regularBadge: {
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#bfdbfe",
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },

  regularBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1d4ed8",
  },

  oilBadge: {
    backgroundColor: "#fef3c7",
    borderWidth: 1,
    borderColor: "#fde68a",
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },

  oilBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#b45309",
  },

  // STEP INDICATOR

  stepIndicator: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    padding: 12,
    marginBottom: 28,
  },

  stepNode: {
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    minWidth: 52,
  },

  stepNodeInactive: {
    opacity: 0.45,
  },

  stepCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },

  stepCircleActive: {
    backgroundColor: "#2563eb",
  },

  stepCircleComplete: {
    backgroundColor: "#16a34a",
  },

  stepCircleInactive: {
    backgroundColor: "#64748b",
  },

  stepCircleText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "700",
  },

  stepLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "#334155",
    textAlign: "center",
  },

  stepLine: {
    flex: 1,
    height: 2,
    backgroundColor: "#e2e8f0",
    marginHorizontal: 5,
    marginBottom: 15,
  },

  stepLineActive: {
    backgroundColor: "#2563eb",
  },

  // SECTIONS

  sectionTitleContainer: {
    marginBottom: 20,
    paddingBottom: 8,
    borderBottomWidth: 2,
    borderBottomColor: "#f1f5f9",
  },

  sectionTitleText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1e293b",
  },

  formGroup: {
    marginBottom: 20,
  },

  fieldLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#475569",
    marginBottom: 6,
  },

  input: {
    minHeight: 46,
    width: "100%",
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    fontSize: 14,
    backgroundColor: "#ffffff",
    color: "#0f172a",
  },

  multilineInput: {
    minHeight: 100,
  },

  placeholderText: {
    color: "#94a3b8",
  },

  // DATE PICKER

  dateInput: {
    minHeight: 46,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: "#ffffff",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  dateInputText: {
    color: "#0f172a",
    fontSize: 14,
  },

  dateModalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.4)",
  },

  dateModalBackdrop: {
    flex: 1,
  },

  dateModalSheet: {
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: 24,
  },

  dateModalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },

  dateModalTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0f172a",
  },

  dateModalCancel: {
    fontSize: 15,
    color: "#64748b",
    fontWeight: "600",
  },

  dateModalDone: {
    fontSize: 15,
    color: "#2563eb",
    fontWeight: "700",
  },

  iosPicker: {
    height: 216,
    alignSelf: "center",
    width: "100%",
  },

  inputHint: {
    fontSize: 11,
    color: "#94a3b8",
    marginTop: 5,
    lineHeight: 16,
  },

  // BUSINESS CATEGORY

  categoryContainer: {
    flexDirection: "row",
    gap: 10,
  },

  categoryOption: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    backgroundColor: "#ffffff",
    borderRadius: 8,
    padding: 12,
    alignItems: "center",
  },

  categorySelected: {
    backgroundColor: "#2563eb",
    borderColor: "#2563eb",
  },

  categorySelectedOil: {
    backgroundColor: "#b45309",
    borderColor: "#b45309",
  },

  categoryText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#334155",
    textAlign: "center",
  },

  categoryPrice: {
    fontSize: 13,
    fontWeight: "700",
    color: "#2563eb",
    marginTop: 5,
  },

  categoryTextSelected: {
    color: "#ffffff",
  },

  // NOTICE BOXES

  warningNotice: {
    backgroundColor: "#fffbeb",
    borderWidth: 1,
    borderColor: "#fef3c7",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },

  warningNoticeText: {
    color: "#b45309",
    fontSize: 12,
    lineHeight: 18,
  },

  infoAlert: {
    padding: 12,
    backgroundColor: "#f8fafc",
    borderLeftWidth: 4,
    borderLeftColor: "#38bdf8",
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    marginBottom: 24,
  },

  infoAlertText: {
    color: "#0369a1",
    fontSize: 13,
    fontWeight: "500",
    lineHeight: 19,
  },

  // DOCUMENT INSTRUCTIONS

  instructionCard: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderStyle: "dashed",
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },

  instructionTitle: {
    color: "#1e293b",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 10,
  },

  instructionText: {
    color: "#475569",
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 10,
  },

  documentList: {
    marginBottom: 12,
    gap: 8,
  },

  documentListItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },

  documentListText: {
    flex: 1,
    color: "#334155",
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 18,
  },

  footerHint: {
    color: "#64748b",
    fontSize: 12,
    fontStyle: "italic",
    lineHeight: 18,
  },

  // FILE UPLOAD

  uploadBox: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: "#cbd5e1",
    borderRadius: 12,
    padding: 24,
    backgroundColor: "#f8fafc",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 160,
  },

  uploadBoxSelected: {
    backgroundColor: "#f0fdf4",
    borderColor: "#16a34a",
    borderStyle: "solid",
  },

  uploadFileText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1e293b",
    textAlign: "center",
    marginTop: 10,
  },

  uploadFileHint: {
    fontSize: 12,
    color: "#64748b",
    textAlign: "center",
    marginTop: 6,
  },

  removeFileButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 10,
    alignSelf: "flex-end",
  },

  removeFileText: {
    fontSize: 12,
    color: "#dc2626",
    fontWeight: "600",
  },

  // REVIEW TABLE

  successNotice: {
    padding: 12,
    backgroundColor: "#f0fdf4",
    borderWidth: 1,
    borderColor: "#bbf7d0",
    borderLeftWidth: 4,
    borderLeftColor: "#16a34a",
    borderRadius: 8,
    marginBottom: 24,
  },

  successNoticeText: {
    color: "#166534",
    fontSize: 13,
    lineHeight: 19,
  },

  totalChargeText: {
    color: "#166534",
    fontSize: 14,
    fontWeight: "700",
    marginTop: 8,
  },

  reviewSection: {
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    overflow: "hidden",
  },

  reviewSectionHeader: {
    backgroundColor: "#f8fafc",
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },

  reviewSectionTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0f172a",
    textTransform: "uppercase",
  },

  reviewRow: {
    flexDirection: "row",
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
    gap: 10,
  },

  reviewLabel: {
    width: "35%",
    fontSize: 12,
    fontWeight: "600",
    color: "#64748b",
  },

  reviewValue: {
    flex: 1,
    fontSize: 12,
    color: "#334155",
    lineHeight: 18,
  },

  reviewSuccess: {
    color: "#16a34a",
    fontWeight: "700",
  },

  reviewError: {
    color: "#dc2626",
    fontWeight: "700",
  },

  // NAVIGATION BUTTONS

  actionNavigation: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginTop: 25,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
  },

  previousButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#e2e8f0",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 8,
  },

  previousButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#334155",
  },

  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#2563eb",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginLeft: "auto",
    flexShrink: 1,
  },

  primaryButtonFull: {
    width: "100%",
    marginLeft: 0,
  },

  primaryButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#ffffff",
    textAlign: "center",
  },

  // MODAL ALERTS

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  alertModal: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
  },

  alertIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },

  alertSuccessIcon: {
    backgroundColor: "#f0fdf4",
  },

  alertErrorIcon: {
    backgroundColor: "#fef2f2",
  },

  alertWarningIcon: {
    backgroundColor: "#fffbeb",
  },

  alertConfirmIcon: {
    backgroundColor: "#eff6ff",
  },

  alertTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: "#111827",
    textAlign: "center",
    marginBottom: 8,
  },

  alertMessage: {
    fontSize: 14,
    lineHeight: 21,
    color: "#64748b",
    textAlign: "center",
  },

  alertButtons: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
    width: "100%",
    marginTop: 22,
  },

  alertCancelButton: {
    flex: 1,
    backgroundColor: "#f1f5f9",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },

  alertCancelText: {
    color: "#475569",
    fontWeight: "600",
  },

  alertConfirmButton: {
    flex: 1,
    backgroundColor: "#2563eb",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },

  alertConfirmText: {
    color: "#ffffff",
    fontWeight: "600",
    textAlign: "center",
  },
});
