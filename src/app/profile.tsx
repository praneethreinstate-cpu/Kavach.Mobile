import { useState } from "react";
import { router } from "expo-router";
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Alert, Modal, FlatList, KeyboardAvoidingView, Platform, useWindowDimensions, Keyboard } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { ArrowLeft, UserRound, Mail, AtSign, ShieldCheck, Pencil, Phone, ChevronDown, Info, LockKeyhole, X, Search, Check, Fingerprint, Timer, KeyRound, ScanLine, History, Smartphone, ChevronRight } from "lucide-react-native";
import { COLORS } from "../constants/colors";
import { useVault, type ProfileData } from "../context/VaultContext";

import { getCountries, getCountryCallingCode, parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js/max";

// Use ISO codes as a fallback on runtimes without Intl.DisplayNames.
const countryName = (code: CountryCode) => {
  try { return new (Intl as unknown as { DisplayNames: new (locales: string[], options: { type: "region" }) => { of: (value: string) => string | undefined } }).DisplayNames(["en"], { type: "region" }).of(code) ?? code; }
  catch { return code; }
};
const countries = getCountries().map(code => ({ code, name: countryName(code), dial: `+${getCountryCallingCode(code)}`, flag: String.fromCodePoint(...Array.from(code, c => 127397 + c.charCodeAt(0))) })).sort((a,b) => a.name.localeCompare(b.name));

function formatMobile(value: string) {
  if (!value.trim()) return "Not added";
  const phone = parsePhoneNumberFromString(value, "IN");
  return phone?.isValid() ? `+${phone.countryCallingCode} - ${phone.nationalNumber}` : value;
}

const AUTO_LOCK = ["Immediately", "30 seconds", "1 minute", "5 minutes", "10 minutes"] as const;

const fields = [
  { key: "name", label: "Full name", Icon: UserRound },
  { key: "username", label: "Username", Icon: AtSign },
  { key: "email", label: "Email address", Icon: Mail },
  { key: "mobile", label: "Mobile number", Icon: Phone },
] as const;

export default function Profile() {
  const { profile, setProfile, clearRecentlyViewed } = useVault();
  const { width, fontScale } = useWindowDimensions();
  const compact = width < 360 || fontScale > 1.3;
  const horizontalPadding = width < 360 ? 12 : 20;
  const [draft, setDraft] = useState<ProfileData>({ ...profile });
  const [editing, setEditing] = useState(false);
  const [country, setCountry] = useState<CountryCode>("IN");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [autoLock, setAutoLock] = useState<typeof AUTO_LOCK[number]>("1 minute");
  const [lockMenu, setLockMenu] = useState(false);
  const pending = (name: string) => Alert.alert(name, "Not available in this frontend demo. Integration and testing are required.");
  const clearHistory = () => Alert.alert("Clear recent history?", "Your saved email password will not be deleted.", [
    { text: "Cancel", style: "cancel" },
    { text: "Clear", style: "destructive", onPress: () => { clearRecentlyViewed(); Alert.alert("History cleared"); } },
  ]);
  const securityRow = (label: string, description: string, Icon: typeof LockKeyhole, action: () => void) => (
    <Pressable style={styles.securityRow} onPress={action} accessibilityRole="button">
      <Icon size={21} color={COLORS.gold} />
      <View style={{ flex: 1, minWidth: 0 }}><Text style={styles.securityTitle}>{label}</Text><Text style={styles.securityDesc}>{description}</Text></View>
      <ChevronRight size={17} color={COLORS.muted} />
    </Pressable>
  );
  const chosen = countries.find(item => item.code === country)!;
  const startEdit = () => {
    const parsed = parsePhoneNumberFromString(profile.mobile || "", "IN");
    setCountry(parsed?.country ?? "IN");
    setDraft({ ...profile, mobile: parsed?.nationalNumber ?? profile.mobile ?? "" });
    setEditing(true);
  };
  const cancel = () => { Keyboard.dismiss(); setDraft({ ...profile }); setEditing(false); };
  const save = () => {
    const next: ProfileData = { name: draft.name.trim(), username: draft.username.trim(), email: draft.email.trim(), mobile: draft.mobile.trim().replace(/[\s()-]/g, "") };
    if (!next.name || !next.username || !next.email) {
      Alert.alert("Required fields", "Enter your name, username and email."); return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email)) {
      Alert.alert("Invalid email", "Enter a valid email address."); return;
    }
    if (next.mobile) {
      if (country === "IN" && !/^[0-9]{10}$/.test(next.mobile)) {
        Alert.alert("Invalid mobile number", "Enter exactly 10 digits, excluding +91."); return;
      }
      const phone = parsePhoneNumberFromString(next.mobile, country);
      if (!phone?.isValid() || phone.country !== country) {
        Alert.alert("Invalid mobile number", `Enter a valid phone number for ${chosen.name}.`); return;
      }
      next.mobile = phone.number;
    }
    Keyboard.dismiss(); setProfile(next); setEditing(false);
  };
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Pressable onPress={() => editing ? cancel() : (router.canGoBack() ? router.back() : router.replace("/dashboard"))} accessibilityLabel="Go back" accessibilityRole="button" hitSlop={10}><ArrowLeft size={24} color={COLORS.primary} /></Pressable>
        <Text style={styles.headerText}>{editing ? "Edit Profile" : "Profile"}</Text>
        <ShieldCheck size={22} color={COLORS.gold} />
      </View>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={[styles.container, { paddingHorizontal: horizontalPadding }]} showsVerticalScrollIndicator keyboardShouldPersistTaps="handled" keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}>
        <View style={styles.hero}>
          <View style={styles.avatar}><UserRound size={40} color={COLORS.gold} strokeWidth={1.5} /></View>
          <Text style={[styles.heading, compact && { fontSize: 26 }]}>{profile.name || "Kavach User"}</Text>
          <Text style={styles.subtitle}>{profile.email || "Not provided"}</Text>
        </View>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>PERSONAL INFORMATION</Text>
          {!editing && <Pressable style={styles.editButton} onPress={startEdit} accessibilityLabel="Edit profile" accessibilityRole="button"><Pencil size={16} color={COLORS.gold} /><Text style={styles.editText}>Edit</Text></Pressable>}
        </View>
        {fields.map(({ key, label, Icon }) => (
          <View key={key}>
            <Text style={styles.label}>{label}</Text>
            {editing && key === "mobile" ? <View style={[styles.mobileRow, compact && styles.stacked]}>
              <Pressable style={[styles.countryButton, compact && { alignSelf: "stretch" }]} accessibilityRole="button" accessibilityLabel="Select country code" onPress={() => { Keyboard.dismiss(); setQuery(""); setPickerOpen(true); }}>
                <Text style={styles.dialText}>{chosen.flag} {chosen.dial}</Text><ChevronDown size={16} color={COLORS.primary} />
              </Pressable>
              <View style={[styles.infoContainer, { flex: compact ? 0 : 1, minWidth: 0 }]}>
                <TextInput style={styles.infoText} accessibilityLabel="Mobile number" value={draft.mobile} placeholder={country === "IN" ? "10-digit mobile number" : "Phone number"} placeholderTextColor={COLORS.muted} keyboardType="phone-pad" maxLength={country === "IN" ? 10 : 15} onChangeText={value => setDraft(previous => ({ ...previous, mobile: value.replace(/[^0-9]/g, "").slice(0, country === "IN" ? 10 : 15) }))} />
              </View>
            </View> : <View style={styles.infoContainer}>
              <Icon size={19} color={COLORS.gold} />
              {editing ? <TextInput style={styles.infoText} accessibilityLabel={label} placeholder={key === "mobile" ? "+91" : label} placeholderTextColor={COLORS.muted} value={draft[key]} onChangeText={value => setDraft(previous => ({ ...previous, [key]: value }))} autoCapitalize={key === "name" ? "words" : "none"} autoCorrect={false} keyboardType={key === "email" ? "email-address" : key === "mobile" ? "phone-pad" : "default"} /> : <Text style={styles.infoText}>{key === "mobile" ? formatMobile(profile.mobile || "") : profile[key] || "Not provided"}</Text>}
            </View>}
          </View>
        ))}
        {editing ? <View style={[styles.actions, compact && styles.stacked]}>
          <Pressable style={[styles.cancelButton, compact && { flex: 0 }]} onPress={cancel} accessibilityRole="button"><Text style={styles.cancelText}>Cancel</Text></Pressable>
          <Pressable style={[styles.saveButton, compact && { flex: 0 }]} onPress={save} accessibilityRole="button"><Text style={styles.saveText}>Save Changes</Text></Pressable>
        </View> : null}
        <View style={styles.noticeCard}><Info size={20} color={COLORS.gold} /><Text style={[styles.notice, { flex: 1, marginTop: 0 }]}>Tap Edit to update your personal information.</Text></View>
        {!editing && <>
          <Text style={[styles.sectionTitle, { marginTop: 26, marginBottom: 12 }]}>SECURITY</Text>
          <View style={styles.securityCard}>
            {securityRow("Change Password", "Backend integration required", LockKeyhole, () => pending("Change Password"))}
            {securityRow("Biometric Unlock", "Native integration required", Fingerprint, () => pending("Biometric Unlock"))}
            {securityRow("Auto Lock", `${autoLock} · Demo only; does not lock the vault`, Timer, () => setLockMenu(true))}
            {securityRow("Recovery Key", "Secure recovery integration required", KeyRound, () => pending("Recovery Key"))}
            {securityRow("Two-Factor Authentication", "Backend integration required", ShieldCheck, () => pending("Two-Factor Authentication"))}
          </View>
          <Text style={[styles.sectionTitle, { marginTop: 26, marginBottom: 12 }]}>PRIVACY</Text>
          <View style={styles.securityCard}>
            {securityRow("Screenshot Protection", "Native integration required", ScanLine, () => pending("Screenshot Protection"))}
            {securityRow("Clear Recent History", "Remove recently viewed passwords", History, clearHistory)}
            {securityRow("Active Devices", "Backend integration required", Smartphone, () => pending("Active Devices"))}
          </View>
        </>}
        <View style={styles.footer}><LockKeyhole size={25} color={COLORS.gold} /><Text style={styles.brand}>kavach<Text style={{ color: COLORS.gold }}>.</Text></Text><Text style={styles.subtitle}>Your privacy. Your control.</Text><Text style={styles.notice}>Profile changes are temporary and not synchronized with a backend.</Text></View>
      </ScrollView>
      </KeyboardAvoidingView>
      <Modal visible={lockMenu} transparent animationType="fade" onRequestClose={() => setLockMenu(false)}>
        <View style={styles.lockOverlay}><View style={styles.lockDialog}>
          <Text style={styles.securityTitle}>Auto Lock</Text>
          <Text style={styles.securityDesc}>Demo preference only. This does not lock the vault.</Text>
          {AUTO_LOCK.map(value => <Pressable key={value} style={styles.securityRow} accessibilityRole="radio" accessibilityState={{ checked: autoLock === value }} onPress={() => { setAutoLock(value); setLockMenu(false); }}><Text style={[styles.securityTitle, { flex: 1 }]}>{value}</Text>{autoLock === value && <Check size={20} color={COLORS.gold} />}</Pressable>)}
          <Pressable style={[styles.cancelButton, { flex: 0 }]} onPress={() => setLockMenu(false)}><Text style={styles.cancelText}>Cancel</Text></Pressable>
        </View></View>
      </Modal>
      <Modal visible={pickerOpen} animationType="slide" onRequestClose={() => setPickerOpen(false)}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.header}>
            <Text style={styles.headerText}>Select country</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Close country list" onPress={() => setPickerOpen(false)} hitSlop={10}><X size={24} color={COLORS.primary} /></Pressable>
          </View>
          <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
            <View style={[styles.infoContainer, { margin: 16 }]}>
              <Search size={19} color={COLORS.gold} />
              <TextInput style={styles.infoText} value={query} onChangeText={setQuery} placeholder="Search country or code" placeholderTextColor={COLORS.muted} autoCorrect={false} accessibilityLabel="Search countries" />
            </View>
            <FlatList style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: horizontalPadding, paddingBottom: 24 }} showsVerticalScrollIndicator keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" data={countries.filter(item => `${item.name} ${item.code} ${item.dial}`.toLowerCase().includes(query.trim().toLowerCase()))} keyExtractor={item => item.code} ListEmptyComponent={<Text style={styles.notice}>No countries found.</Text>} renderItem={({ item }) => (
              <Pressable accessibilityRole="button" accessibilityState={{ selected: country === item.code }} style={styles.countryOption} onPress={() => { if (country !== item.code) setDraft(previous => ({ ...previous, mobile: "" })); setCountry(item.code); Keyboard.dismiss(); setPickerOpen(false); }}>
                <Text style={styles.flag}>{item.flag}</Text>
                <Text style={styles.infoText}>{item.name}</Text>
                <Text style={styles.editText}>{item.dial}</Text>
                {country === item.code && <Check size={18} color={COLORS.primary} />}
              </Pressable>
            )} />
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  securityCard: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 14, backgroundColor: "#ffffff" },
  securityRow: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 56, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: COLORS.border },
  securityTitle: { fontFamily: "DMSans_600SemiBold", fontSize: 14, color: COLORS.primary },
  securityDesc: { fontFamily: "DMSans_400Regular", fontSize: 12, lineHeight: 18, color: COLORS.muted, marginTop: 4 },
  lockOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "center", padding: 20 },
  lockDialog: { backgroundColor: COLORS.background, borderRadius: 14, padding: 20, gap: 8, width: "100%", maxWidth: 480, alignSelf: "center" },
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  header: { minHeight: 60, flexDirection: "row", alignItems: "center", paddingHorizontal: 20, gap: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  headerText: { flex: 1, fontFamily: "DMSans_600SemiBold", fontSize: 15, color: COLORS.primary },
  container: { paddingTop: 20, paddingBottom: 40, flexGrow: 1, width: "100%", maxWidth: 640, alignSelf: "center" },
  stacked: { flexDirection: "column" },
  dialText: { fontFamily: "DMSans_400Regular", fontSize: 14, color: COLORS.primary, flexShrink: 1 },
  mobileRow: { flexDirection: "row", alignItems: "stretch", gap: 8 },
  countryButton: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 10, minWidth: 106, minHeight: 48, flexShrink: 0, borderWidth: 1, borderColor: COLORS.border, borderRadius: 9 },
  countryOption: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 56, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  flag: { fontSize: 22 },
  eyebrow: { fontFamily: "DMSans_700Bold", fontSize: 10, letterSpacing: 2, color: COLORS.gold, marginBottom: 8 },
  heading: { fontFamily: "PlayfairDisplay_400Regular", fontSize: 32, color: COLORS.primary, textAlign: "center" },
  subtitle: { fontFamily: "DMSans_400Regular", fontSize: 13, color: COLORS.muted, marginTop: 6 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, marginTop: 26 },
  sectionTitle: { flexShrink: 1, fontFamily: "DMSans_700Bold", fontSize: 10, letterSpacing: 1.2, color: COLORS.gold },
  editButton: { flexDirection: "row", alignItems: "center", gap: 5, minHeight: 44, paddingHorizontal: 4 },
  editText: { fontFamily: "DMSans_600SemiBold", fontSize: 13, color: COLORS.gold },
  label: { fontFamily: "DMSans_600SemiBold", fontSize: 12, color: COLORS.muted, marginTop: 14, marginBottom: 7 },
  infoContainer: { flexDirection: "row", alignItems: "center", backgroundColor: "#ffffff", borderWidth: 1, borderColor: COLORS.border, borderRadius: 9, minHeight: 48, paddingHorizontal: 13, paddingVertical: 12, gap: 12 },
  infoText: { flex: 1, minWidth: 0, fontFamily: "DMSans_400Regular", fontSize: 14, color: COLORS.primary, padding: 0 },
  actions: { flexDirection: "row", gap: 10, marginTop: 24 },
  cancelButton: { flex: 1, minHeight: 46, borderRadius: 9, borderWidth: 1, borderColor: COLORS.border, alignItems: "center", justifyContent: "center" },
  saveButton: { flex: 1.5, minHeight: 46, borderRadius: 9, backgroundColor: COLORS.button, alignItems: "center", justifyContent: "center" },
  cancelText: { fontFamily: "DMSans_600SemiBold", fontSize: 13, color: COLORS.primary },
  saveText: { fontFamily: "DMSans_600SemiBold", fontSize: 13, color: COLORS.buttonText },
  hero: { alignItems: "center", paddingVertical: 18, gap: 8 },
  avatar: { width: 88, height: 88, borderRadius: 44, backgroundColor: "#f1ede3", borderWidth: 1, borderColor: COLORS.gold, alignItems: "center", justifyContent: "center" },
  noticeCard: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#f1ede3", padding: 14, borderRadius: 9, marginTop: 22 },
  footer: { alignItems: "center", gap: 6, borderTopWidth: 1, borderTopColor: COLORS.border, marginTop: 30, paddingTop: 20 },
  brand: { fontFamily: "PlayfairDisplay_600SemiBold", fontSize: 25, color: COLORS.primary },
  notice: { fontFamily: "DMSans_400Regular", fontSize: 11, lineHeight: 18, color: COLORS.muted, marginTop: 20 },
});
