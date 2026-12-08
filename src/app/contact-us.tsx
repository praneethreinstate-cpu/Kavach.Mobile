import { useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Alert, KeyboardAvoidingView, Platform, Keyboard, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import { ArrowLeft, Headphones, Send, ShieldCheck, LockKeyhole } from "lucide-react-native";
import { COLORS } from "../constants/colors";
import { useVault } from "../context/VaultContext";

export default function ContactUs() {
  const { profile } = useVault();
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const { width } = useWindowDimensions();
  const valid = Boolean(name.trim() && subject.trim() && message.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()));
  const submit = () => {
    if (![name, email, subject, message].every(value => value.trim())) {
      Alert.alert("Missing details", "Please complete all fields.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      Alert.alert("Invalid email", "Please enter a valid email address.");
      return;
    }
    Keyboard.dismiss();
    Alert.alert("Contact service unavailable", "Your message has not been sent. Support integration is not configured yet.");
  };
  return (
    <SafeAreaView style={s.safe}>
      <StatusBar style="dark" />
      <View style={s.header}>
        <Pressable style={s.iconButton} onPress={() => router.canGoBack() ? router.back() : router.replace("/dashboard")} accessibilityRole="button" accessibilityLabel="Go back"><ArrowLeft size={24} color={COLORS.primary} /></Pressable>
        <Text style={s.brand}>KAVACH</Text>
        <View style={s.iconButton}><ShieldCheck size={24} color={COLORS.gold} /></View>
      </View>
      <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={[s.content, { paddingHorizontal: width < 360 ? 12 : 20 }]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} keyboardDismissMode="on-drag">
          <View style={s.hero}>
          <View style={s.tile}><Headphones size={36} color={COLORS.gold} /></View>
          <Text style={s.title}>Contact Us</Text>
          <Text style={s.subtitle}>Have a question or suggestion? We’d love to hear from you.</Text>
          </View>
          <View style={s.card}>
            <Text style={s.section}>GET IN TOUCH</Text>
            <Text style={s.label}>Full name *</Text>
            <TextInput style={s.input} value={name} onChangeText={setName} placeholder="Enter your full name" placeholderTextColor={COLORS.muted} autoCapitalize="words" accessibilityLabel="Full name" maxLength={100} />
            <Text style={s.label}>Email address *</Text>
            <TextInput style={s.input} value={email} onChangeText={setEmail} placeholder="Enter your email address" placeholderTextColor={COLORS.muted} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} accessibilityLabel="Email address" maxLength={254} />
            <Text style={s.label}>Subject *</Text>
            <TextInput style={s.input} value={subject} onChangeText={setSubject} placeholder="Enter subject" placeholderTextColor={COLORS.muted} accessibilityLabel="Subject" maxLength={150} />
            <Text style={s.label}>Message *</Text>
            <TextInput style={[s.input, s.message]} value={message} onChangeText={setMessage} placeholder="How can we help?" placeholderTextColor={COLORS.muted} multiline textAlignVertical="top" accessibilityLabel="Message" maxLength={2000} />
            <View style={s.warning}><ShieldCheck size={22} color={COLORS.gold} /><Text style={s.warningText}>Please do not include passwords, recovery keys or sensitive information in your message.</Text></View>
            <Pressable style={[s.button, !valid && s.disabled]} disabled={!valid} onPress={submit} accessibilityRole="button" accessibilityState={{ disabled: !valid }}><Send size={18} color={COLORS.buttonText} /><Text style={s.buttonText}>Send Message</Text></Pressable>
          </View>
          <Text style={s.notice}>Frontend demo: message delivery is not connected.</Text>
          <View style={s.footer}><LockKeyhole size={26} color={COLORS.gold} /><Text style={s.footerBrand}>kavach<Text style={{color: COLORS.gold}}>.</Text></Text><Text style={s.notice}>Your privacy. Your control.</Text></View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  flex: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 18, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  iconButton: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  brand: { flex: 1, textAlign: "center", fontFamily: "PlayfairDisplay_600SemiBold", fontSize: 19, letterSpacing: 4, color: COLORS.gold },
  content: { width: "100%", maxWidth: 720, alignSelf: "center", padding: 20, paddingBottom: 36 },
  tile: { width: 80, height: 80, borderRadius: 40, backgroundColor: "#f1ede3", alignItems: "center", justifyContent: "center", marginBottom: 14 },
  title: { fontFamily: "PlayfairDisplay_400Regular", fontSize: 28, color: COLORS.primary, textAlign: "center" },
  subtitle: { fontFamily: "DMSans_400Regular", fontSize: 14, lineHeight: 21, color: COLORS.muted, marginTop: 7, marginBottom: 24, textAlign: "center" },
  card: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 16 },
  label: { fontFamily: "DMSans_600SemiBold", fontSize: 13, color: COLORS.primary, marginBottom: 8 },
  input: { backgroundColor: "#ffffff", minHeight: 48, borderWidth: 1, borderColor: COLORS.border, borderRadius: 9, paddingHorizontal: 12, paddingVertical: 12, fontFamily: "DMSans_400Regular", fontSize: 14, color: COLORS.primary, marginBottom: 18 },
  message: { minHeight: 120 },
  button: { minHeight: 48, borderRadius: 9, backgroundColor: COLORS.button, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, padding: 12 },
  buttonText: { fontFamily: "DMSans_600SemiBold", color: COLORS.buttonText, fontSize: 14 },
  hero: { alignItems: "center", paddingTop: 12 },
  section: { fontFamily: "DMSans_700Bold", fontSize: 11, letterSpacing: 1.3, color: COLORS.gold, marginBottom: 18 },
  warning: { flexDirection: "row", alignItems: "flex-start", gap: 10, backgroundColor: "#f1ede3", borderRadius: 9, padding: 12, marginBottom: 18 },
  warningText: { flex: 1, fontFamily: "DMSans_400Regular", fontSize: 12, lineHeight: 19, color: COLORS.primary },
  disabled: { opacity: 0.5 },
  footer: { alignItems: "center", borderTopWidth: 1, borderTopColor: COLORS.border, marginTop: 24, paddingTop: 24, gap: 6 },
  footerBrand: { fontFamily: "PlayfairDisplay_600SemiBold", fontSize: 25, color: COLORS.primary },
  notice: { fontFamily: "DMSans_400Regular", fontSize: 12, color: COLORS.muted, lineHeight: 19, marginTop: 18 },
});
