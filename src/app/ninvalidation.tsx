import React, { useMemo, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useApp } from "../context/AppContext";
import { useRouter } from "expo-router/build/hooks/useRouter";

type ServiceId = "nin_name_modification" | "nin_phone_modification" | "nin_address_modification" | "nin_validation";
type ReceiptData = { reference_id?: string; reportID?: string; order_id?: string | number; service_name?: string; amount_charged?: string | number; status?: string; note?: string };
type NoticeButton = { label: string; secondary?: boolean; onPress?: () => void };
type Notice = { visible: boolean; title: string; message: string; icon: keyof typeof Ionicons.glyphMap; color: string; buttons?: NoticeButton[] };

const SERVICES: { id: ServiceId; label: string; desc: string; priceId: string }[] = [
 { id:"nin_name_modification", label:"NIN Name Modification", desc:"Update registered Surnames, First names, or Middle strings.", priceId:"15" },
 { id:"nin_phone_modification", label:"NIN Phone Modification", desc:"Update primary telephony routing parameters.", priceId:"16" },
 { id:"nin_address_modification", label:"NIN Address Modification", desc:"Modify official residential localization context lines.", priceId:"17" },
 { id:"nin_validation", label:"NIN Digit Validation", desc:"Re-validate operational structural numbers and date mappings.", priceId:"18" },
];

const NINModificationManagement = () => {
    const router = useRouter();
 const { api_url, user, fetchUserProfileById, prices } = useApp();
 const [activeModal, setActiveModal] = useState<ServiceId | null>(null);
 const [confirmedConsent, setConfirmedConsent] = useState(false);
 const [loading, setLoading] = useState(false);
 const [receiptData, setReceiptData] = useState<ReceiptData | null>(null);
 const [fields, setFields] = useState({ nin:"", nin_digits:"", surname:"", firstname:"", middlename:"", phone_number:"", new_surname:"", new_firstname:"", new_middlename:"", new_phone_number:"", new_address:"", date_of_birth:"" });
 const [notice, setNotice] = useState<Notice>({ visible:false, title:"", message:"", icon:"alert-circle", color:"#dc2626" });
 const fees = useMemo(() => {
  const findPrice = (id:string) => prices?.find((p:any)=>String(p.id)===id)?.price ?? null;
  return { nin_name_modification:findPrice("15"), nin_phone_modification:findPrice("16"), nin_address_modification:findPrice("17"), nin_validation:findPrice("18") };
 },[prices]);
 const activeService = SERVICES.find(s=>s.id===activeModal);
 const currentFee = Number(activeModal ? fees[activeModal] || 0 : 0);
 const money = (v:unknown, min=2) => Number(v||0).toLocaleString(undefined,{minimumFractionDigits:min,maximumFractionDigits:2});
 const updateField = (name:keyof typeof fields, value:string) => setFields(old=>({...old,[name]:value}));
 const closeModalPipeline = () => { setActiveModal(null); setConfirmedConsent(false); };
 const closeNotice = () => setNotice(old=>({...old,visible:false}));
 const showNotice = (title:string,message:string,icon:keyof typeof Ionicons.glyphMap="alert-circle",color="#dc2626",buttons?:NoticeButton[]) => setNotice({visible:true,title,message,icon,color,buttons});

 const executeOrderSubmission = () => {
  if(!activeModal) return;
  if(!confirmedConsent){ showNotice("Consent Verification","You must check the confirmation toggle box declaration statement.","alert-circle","#d97706"); return; }
  // Original wallet-balance validation was commented out; preserve that behavior.
  showNotice("Confirm Processing Payment",`Authorize immediate deduction of ₦${currentFee.toLocaleString()} for this request? Proceeding pushes order straight to validation queues.`,"help-circle","#2563eb",[
   {label:"Cancel",secondary:true,onPress:closeNotice},
   {label:"Yes, Submit Order",onPress:()=>{closeNotice();void submitOrder();}}
  ]);
 };
 const submitOrder = async () => {
  if(!activeModal) return;
  setLoading(true); setReceiptData(null);
  const payload:Record<string,any>={userId:user?.id,service_type:activeModal,consent:confirmedConsent};
  if(activeModal==="nin_validation") { payload.nin_digits=fields.nin_digits; payload.date_of_birth=fields.date_of_birth; }
  else {
   payload.nin=fields.nin; payload.surname=fields.surname; payload.firstname=fields.firstname; payload.middlename=fields.middlename;
   if(activeModal==="nin_name_modification") { payload.phone_number=fields.phone_number; payload.new_surname=fields.new_surname; payload.new_firstname=fields.new_firstname; payload.new_middlename=fields.new_middlename; }
   else if(activeModal==="nin_phone_modification") payload.new_phone_number=fields.new_phone_number;
   else if(activeModal==="nin_address_modification") { payload.phone_number=fields.phone_number; payload.new_address=fields.new_address; }
  }
  try {
   const baseUrl=String(api_url||"").replace(/\/+$/,"");
   const response=await fetch(`${baseUrl}/submit_nin_modification.php`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
   const data=await response.json();
   if(response.ok&&data.success){
    setReceiptData(data.data);
    showNotice("Submission Logged","Your request has been saved and is pending verification review.","checkmark-circle","#2563eb");
    fetchUserProfileById(); closeModalPipeline();
   } else showNotice("Submission Rejected",data.error||"Server rejected order arguments profile context parameters.");
  } catch(e){ showNotice("Network Disruption","Could not connect securely to server portals. Try again.","cloud-offline"); }
  finally{setLoading(false);}
 };

    const handleBackToHome = () => {
  router.replace("/(tabs)/home");
};


 const openService=(id:ServiceId)=>{setConfirmedConsent(false);setActiveModal(id);};
 const renderField=(label:string,name:keyof typeof fields,placeholder:string,opts?:{required?:boolean;keyboardType?:"default"|"number-pad"|"phone-pad";maxLength?:number;})=>(
  <View style={styles.field} key={name}>
   <Text style={styles.fieldLabel}>{label}</Text>
   <TextInput style={styles.input} value={fields[name]} onChangeText={v=>updateField(name,opts?.keyboardType==="number-pad"?v.replace(/\D/g,""):v)} placeholder={placeholder} placeholderTextColor="#94a3b8" keyboardType={opts?.keyboardType||"default"} maxLength={opts?.maxLength} editable={!loading} autoCapitalize="words" />
   {opts?.required&&<Text style={styles.required}>Required</Text>}
  </View>
 );
 return <KeyboardAvoidingView style={styles.root} behavior={Platform.OS==="ios"?"padding":undefined}>
  <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
   <View style={styles.header}><View style={styles.headerIcon}><Ionicons name="person-add-outline" size={19} color="#0f172a"/></View><View style={{flex:1}}><Text style={styles.headerTitle}>NIN Modification &amp; Validation Portal</Text><Text style={styles.headerSubtitle}>Select a package configuration layer below to launch its customized parameters submission form.</Text></View></View>
   <View style={styles.warning}><Ionicons name="information-circle-outline" size={16} color="#b45309"/><Text style={styles.warningText}><Text style={{fontWeight:"800"}}>Crucial Rule Checklist: </Text>Double entries across applications trigger absolute portal rejections without refund windows. Ensure this process has not been queued anywhere else.</Text></View>
   <View style={styles.mainLayout}>
    <View style={{flex:1}}><Text style={styles.sectionTitle}>Available Modification Directories</Text><View style={styles.serviceGrid}>{SERVICES.map(s=><Pressable key={s.id} style={({pressed})=>[styles.serviceCard,pressed&&{borderColor:"#2563eb",opacity:.93}]} onPress={()=>openService(s.id)} disabled={loading}><Text style={styles.serviceTitle}>{s.label}</Text><Text style={styles.serviceDesc}>{s.desc}</Text><Text style={styles.rate}>Launch Order Form • ₦{money(fees[s.id])}</Text></Pressable>)}</View></View>
    
                      <Pressable
                              onPress={handleBackToHome}
                              style={styles.backButton}
                            >
                              <Ionicons name="arrow-back" size={24} color="#0B1B48" />
                              <Text style={styles.backButtonText}>Back to Dashboard</Text>
                            </Pressable>
    <View style={styles.sidePanel}><View style={styles.walletCard}><View style={styles.walletRow}><Ionicons name="wallet-outline" size={14} color="#64748b"/><Text style={styles.walletLabel}>Balance Available</Text></View><Text style={styles.walletBalance}>₦{money(user?.balance)}</Text></View>
     {receiptData?<View style={styles.receipt}><View style={styles.receiptHeader}><Ionicons name="receipt-outline" size={16} color="#2563eb"/><Text style={styles.receiptHeading}>ORDER PROCESSING STATUS SLIP</Text></View><View style={styles.successBanner}><Ionicons name="checkmark-circle" size={20} color="#059669"/><View style={{flex:1}}><Text style={styles.successTitle}>SUBMITTED SUCCESSFULLY</Text><Text style={styles.reference}>Reference: {receiptData.reference_id||receiptData.reportID||"N/A"}</Text></View></View><View style={styles.dashed}/><View style={styles.metadataGrid}><View style={styles.metaCell}><Text style={styles.metaLabel}>ORDER ID</Text><Text style={styles.metaValue}>#{receiptData.order_id||"N/A"}</Text></View><View style={styles.metaCell}><Text style={styles.metaLabel}>SERVICE MODEL</Text><Text style={[styles.metaValue,{fontSize:11}]}>{receiptData.service_name||"NIL Modification"}</Text></View><View style={styles.metaCell}><Text style={styles.metaLabel}>AMOUNT CHARGED</Text><Text style={styles.metaValue}>₦{money(receiptData.amount_charged)}</Text></View><View style={styles.metaCell}><Text style={styles.metaLabel}>QUEUE STATUS</Text><Text style={[styles.metaValue,{color:"#d97706"}]}>{(receiptData.status||"pending").toUpperCase()}</Text></View></View><View style={styles.advisory}><Text style={styles.metaLabel}>SYSTEM PROCESSING ADVISORY REMARK</Text><Text style={styles.advisoryText}>{receiptData.note||"Your order modifications arguments have entered the verification pipeline context cleanly."}</Text></View></View>:<View style={styles.emptyReceipt}><Ionicons name="person-add-outline" size={25} color="#94a3b8"/><Text style={styles.emptyTitle}>Receipt Preview Area</Text><Text style={styles.emptyText}>Your processing transaction slip summary elements render instantly inside this container viewport upon submission execution confirmation.</Text></View>}
    </View>
   </View>
  </ScrollView>
  <Modal transparent visible={!!activeModal} animationType="fade" onRequestClose={closeModalPipeline}><View style={styles.modalOverlay}><KeyboardAvoidingView style={styles.modalKeyboard} behavior={Platform.OS==="ios"?"padding":undefined}><View style={styles.modalCard}>
   <View style={styles.modalHeader}><View style={{flex:1}}><Text style={styles.modalTitle}>{activeService?.label}</Text><Text style={styles.modalFee}>Order Fee: ₦{money(currentFee)}</Text></View><Pressable style={styles.closeButton} onPress={closeModalPipeline} disabled={loading}><Ionicons name="close" size={17} color="#475569"/></Pressable></View>
   <ScrollView style={styles.modalScroll} contentContainerStyle={styles.modalBody} keyboardShouldPersistTaps="handled">
    <View style={styles.stepHeading}><View style={styles.stepBadge}><Text style={styles.stepNum}>01</Text></View><Text style={styles.stepTitle}>Complete Input Parameter Grid</Text></View>
    <View style={{gap:8}}>
     {activeModal==="nin_validation"?<View style={styles.inputGrid}>{renderField("11-Digit NIN Number","nin_digits","e.g. 12345678901",{required:true,keyboardType:"number-pad",maxLength:11})}<View style={styles.field}><Text style={styles.fieldLabel}>Date of Birth</Text><TextInput style={styles.input} value={fields.date_of_birth} onChangeText={v=>updateField("date_of_birth",v)} placeholder="YYYY-MM-DD" placeholderTextColor="#94a3b8" editable={!loading} keyboardType="numbers-and-punctuation"/><Text style={styles.required}>Required (YYYY-MM-DD)</Text></View></View>:<>
      <View style={styles.inputGrid}>{renderField("Current 11-Digit NIN","nin","Enter current NIN",{required:true,keyboardType:"number-pad",maxLength:11})}{renderField("Current Surname","surname","Current Surname",{required:true})}{renderField("Current First Name","firstname","Current First Name",{required:true})}{renderField("Current Middle Name","middlename","Optional Middle Name")}</View>
      {activeModal==="nin_name_modification"&&<View style={styles.branch}><Text style={styles.branchTitle}>NEW TARGET PROFILE ATTRIBUTES</Text><View style={styles.inputGrid}>{renderField("Registered Telephone","phone_number","Current Phone",{required:true,keyboardType:"phone-pad"})}{renderField("New Target Surname","new_surname","New Surname",{required:true})}{renderField("New Target First Name","new_firstname","New First Name",{required:true})}{renderField("New Target Middle Name","new_middlename","New Middle Name")}</View></View>}
      {activeModal==="nin_phone_modification"&&<View style={styles.branch}>{renderField("New Mobile Phone Number Configuration","new_phone_number","Enter new mobile number",{required:true,keyboardType:"phone-pad",maxLength:11})}</View>}
      {activeModal==="nin_address_modification"&&<View style={styles.branch}><View style={styles.inputGrid}>{renderField("Registered Telephone","phone_number","Current phone link",{required:true,keyboardType:"phone-pad"})}<View style={[styles.field,{width:"100%"}]}><Text style={styles.fieldLabel}>Complete New Physical Residential Address String</Text><TextInput style={styles.input} value={fields.new_address} onChangeText={v=>updateField("new_address",v)} placeholder="e.g. 15 Allen Avenue, Ikeja, Lagos" placeholderTextColor="#94a3b8" editable={!loading} autoCapitalize="sentences"/><Text style={styles.required}>Required</Text></View></View></View>}
     </>}
    </View>
    <View style={styles.dashed}/><View style={styles.stepHeading}><View style={styles.stepBadge}><Text style={styles.stepNum}>02</Text></View><Text style={styles.stepTitle}>Authorize Ledger Charges</Text></View>
    <Pressable style={styles.consent} onPress={()=>setConfirmedConsent(v=>!v)} disabled={loading} accessibilityRole="checkbox" accessibilityState={{checked:confirmedConsent}}><View style={[styles.checkbox,confirmedConsent&&styles.checkboxChecked]}>{confirmedConsent&&<Ionicons name="checkmark" size={13} color="#fff"/>}</View><Text style={styles.consentText}>I clarify all parameters provided are accurate. I authorize immediate subtraction of ₦{money(currentFee,0)} from my wallet assets.</Text></Pressable>
   </ScrollView>
   <View style={styles.modalFooter}><Pressable style={styles.cancelButton} onPress={closeModalPipeline} disabled={loading}><Text style={styles.cancelText}>Cancel</Text></Pressable><Pressable style={[styles.submitButton,loading&&styles.disabled]} onPress={executeOrderSubmission} disabled={loading}>{loading?<View style={styles.loadingRow}><ActivityIndicator color="#fff" size="small"/><Text style={styles.submitText}>Processing...</Text></View>:<Text style={styles.submitText}>Submit Secure Order</Text>}</Pressable></View>
  </View></KeyboardAvoidingView></View></Modal>
  <Modal transparent visible={notice.visible} animationType="fade" onRequestClose={closeNotice}><View style={styles.noticeOverlay}><View style={styles.noticeCard}><View style={[styles.noticeIcon,{backgroundColor:`${notice.color}18`}]}><Ionicons name={notice.icon} size={30} color={notice.color}/></View><Text style={styles.noticeTitle}>{notice.title}</Text><Text style={styles.noticeMessage}>{notice.message}</Text><View style={styles.noticeButtons}>{(notice.buttons||[{label:"OK"}]).map((b,i)=><Pressable key={`${b.label}-${i}`} style={[styles.noticeButton,b.secondary&&styles.noticeSecondary]} onPress={b.onPress||closeNotice}><Text style={[styles.noticeButtonText,b.secondary&&styles.noticeSecondaryText]}>{b.label}</Text></Pressable>)}</View></View></View></Modal>
 </KeyboardAvoidingView>;
};
export default NINModificationManagement;

const styles=StyleSheet.create({
 root:{flex:1,backgroundColor:"#f8fafc"},screen:{flex:1},content:{padding:10,gap:10,paddingBottom:24, paddingTop:40},header:{flexDirection:"row",alignItems:"center",gap:10,backgroundColor:"#f8fafc",borderWidth:1,borderColor:"#e2e8f0",borderRadius:8,padding:10},headerIcon:{width:32,height:32,alignItems:"center",justifyContent:"center",backgroundColor:"#eef2f6",borderWidth:1,borderColor:"#cbd5e1",borderRadius:6},headerTitle:{fontSize:15,fontWeight:"800",color:"#2563eb"},headerSubtitle:{fontSize:11,lineHeight:15,color:"#64748b",marginTop:2},warning:{flexDirection:"row",alignItems:"flex-start",gap:8,backgroundColor:"#fffbeb",borderWidth:1,borderColor:"#fde68a",borderRadius:8,padding:10},warningText:{flex:1,fontSize:11,lineHeight:15,color:"#b45309"},mainLayout:{flexDirection:"column",gap:10},sectionTitle:{fontSize:12,fontWeight:"700",color:"#475569",marginBottom:8,textTransform:"uppercase",letterSpacing:.3},serviceGrid:{gap:8},serviceCard:{backgroundColor:"#fff",borderWidth:1,borderColor:"#e2e8f0",padding:12,borderRadius:8},serviceTitle:{fontSize:13,fontWeight:"800",color:"#0f172a"},serviceDesc:{fontSize:11,lineHeight:15,color:"#64748b",marginTop:4,marginBottom:8},rate:{alignSelf:"flex-start",fontSize:11,fontWeight:"700",color:"#2563eb",backgroundColor:"#eff6ff",paddingHorizontal:6,paddingVertical:3,borderRadius:4},sidePanel:{gap:10},walletCard:{backgroundColor:"#fff",borderWidth:1,borderColor:"#e2e8f0",borderRadius:10,padding:10},walletRow:{flexDirection:"row",alignItems:"center",gap:6},walletLabel:{fontSize:10,fontWeight:"600",color:"#64748b"},walletBalance:{fontSize:18,fontWeight:"800",color:"#0f172a",marginTop:4},receipt:{backgroundColor:"#fff",borderWidth:1,borderColor:"#e2e8f0",borderRadius:10,padding:10,gap:10},receiptHeader:{flexDirection:"row",alignItems:"center",gap:6,borderBottomWidth:1,borderBottomColor:"#f1f5f9",paddingBottom:8},receiptHeading:{fontSize:10,fontWeight:"700",color:"#475569"},successBanner:{flexDirection:"row",alignItems:"center",gap:10,backgroundColor:"#ecfdf5",borderWidth:1,borderColor:"#a7f3d0",padding:8,borderRadius:6},successTitle:{fontSize:11,fontWeight:"800",color:"#065f46"},reference:{fontSize:11,fontWeight:"600",color:"#047857",marginTop:2},dashed:{borderTopWidth:1,borderStyle:"dashed",borderColor:"#e2e8f0",width:"100%"},metadataGrid:{flexDirection:"row",flexWrap:"wrap",gap:10},metaCell:{width:"47%",gap:2},metaLabel:{fontSize:9,fontWeight:"600",color:"#94a3b8"},metaValue:{fontSize:12,fontWeight:"700",color:"#1e293b"},advisory:{backgroundColor:"#f8fafc",borderWidth:1,borderColor:"#e2e8f0",borderRadius:6,padding:8,gap:3},advisoryText:{fontSize:11,lineHeight:15,color:"#334155",fontWeight:"600"},emptyReceipt:{backgroundColor:"#f8fafc",borderWidth:1,borderStyle:"dashed",borderColor:"#cbd5e1",borderRadius:10,padding:20,alignItems:"center",justifyContent:"center"},emptyTitle:{fontSize:12,fontWeight:"700",color:"#475569",marginTop:7,textTransform:"uppercase"},emptyText:{fontSize:11,lineHeight:15,color:"#64748b",marginTop:4,textAlign:"center",maxWidth:250},
 modalOverlay:{flex:1,backgroundColor:"rgba(15,23,42,.6)",alignItems:"center",justifyContent:"center",padding:12},modalKeyboard:{width:"100%",flex:1,justifyContent:"center",maxHeight:"95%"},modalCard:{width:"100%",maxWidth:580,maxHeight:"100%",backgroundColor:"#fff",borderRadius:12,borderWidth:1,borderColor:"#e2e8f0",overflow:"hidden",alignSelf:"center"},modalHeader:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",paddingHorizontal:16,paddingVertical:12,borderBottomWidth:1,borderBottomColor:"#e2e8f0"},modalTitle:{fontSize:14,fontWeight:"800",color:"#0f172a"},modalFee:{fontSize:11,fontWeight:"700",color:"#2563eb",marginTop:2},closeButton:{width:28,height:28,borderRadius:14,backgroundColor:"#f1f5f9",borderWidth:1,borderColor:"#cbd5e1",alignItems:"center",justifyContent:"center",marginLeft:10},modalScroll:{flexShrink:1},modalBody:{padding:16,gap:12},stepHeading:{flexDirection:"row",alignItems:"center",gap:8},stepBadge:{width:18,height:18,borderRadius:4,backgroundColor:"#0f172a",alignItems:"center",justifyContent:"center"},stepNum:{fontSize:10,fontWeight:"800",color:"#fff"},stepTitle:{fontSize:11,fontWeight:"800",color:"#1e293b",textTransform:"uppercase",flexShrink:1},inputGrid:{flexDirection:"row",flexWrap:"wrap",gap:8},field:{width:"48%",minWidth:130,flexGrow:1,gap:3},fieldLabel:{fontSize:10,fontWeight:"600",color:"#64748b"},input:{width:"100%",paddingHorizontal:9,paddingVertical:Platform.OS==="ios"?10:8,fontSize:13,color:"#0f172a",backgroundColor:"#f8fafc",borderWidth:1,borderColor:"#cbd5e1",borderRadius:6},required:{fontSize:9,color:"#64748b"},branch:{backgroundColor:"#f8fafc",padding:10,borderRadius:6,borderWidth:1,borderColor:"#e2e8f0",gap:8},branchTitle:{fontSize:11,fontWeight:"800",color:"#2563eb"},consent:{flexDirection:"row",alignItems:"flex-start",gap:8,padding:10,backgroundColor:"#f8fafc",borderWidth:1,borderColor:"#e2e8f0",borderRadius:6},checkbox:{width:18,height:18,marginTop:1,borderWidth:1,borderColor:"#94a3b8",borderRadius:3,backgroundColor:"#fff",alignItems:"center",justifyContent:"center"},checkboxChecked:{backgroundColor:"#2563eb",borderColor:"#2563eb"},consentText:{flex:1,fontSize:11,lineHeight:15,color:"#334155",fontWeight:"500"},modalFooter:{flexDirection:"row",justifyContent:"flex-end",gap:8,paddingHorizontal:16,paddingVertical:12,borderTopWidth:1,borderTopColor:"#e2e8f0",backgroundColor:"#f8fafc"},cancelButton:{backgroundColor:"#fff",borderWidth:1,borderColor:"#cbd5e1",borderRadius:6,paddingHorizontal:16,paddingVertical:10,alignItems:"center",justifyContent:"center"},cancelText:{fontSize:13,fontWeight:"700",color:"#475569"},submitButton:{backgroundColor:"#2563eb",borderRadius:6,paddingHorizontal:16,paddingVertical:10,alignItems:"center",justifyContent:"center",minWidth:145},disabled:{backgroundColor:"#94a3b8"},submitText:{fontSize:13,fontWeight:"700",color:"#fff",textAlign:"center"},loadingRow:{flexDirection:"row",alignItems:"center",justifyContent:"center",gap:8},
 noticeOverlay:{flex:1,backgroundColor:"rgba(15,23,42,.45)",alignItems:"center",justifyContent:"center",padding:20},noticeCard:{width:"100%",maxWidth:420,backgroundColor:"#fff",borderRadius:14,padding:20,alignItems:"center"},noticeIcon:{width:58,height:58,borderRadius:29,alignItems:"center",justifyContent:"center",marginBottom:12},noticeTitle:{fontSize:18,fontWeight:"800",color:"#0f172a",textAlign:"center"},noticeMessage:{fontSize:14,lineHeight:20,color:"#64748b",textAlign:"center",marginTop:8},noticeButtons:{flexDirection:"row",justifyContent:"center",gap:10,flexWrap:"wrap",marginTop:18,width:"100%"},noticeButton:{minHeight:40,minWidth:110,flex:1,alignItems:"center",justifyContent:"center",paddingHorizontal:12,paddingVertical:10,borderRadius:7,backgroundColor:"#2563eb"},noticeSecondary:{backgroundColor:"#e2e8f0"},noticeButtonText:{fontSize:13,fontWeight:"700",color:"#fff"},noticeSecondaryText:{color:"#334155"},
backButton: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
  paddingVertical: 10,
  paddingHorizontal: 14,
  borderRadius: 10,
  backgroundColor: "#F1F5F9",
//   alignSelf: "flex-start",
},

backButtonText: {
  fontSize: 15,
  fontWeight: "600",
  color: "#0B1B48",
  textAlign: "center",
},
});
