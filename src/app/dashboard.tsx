import { useState } from "react";
import { router, type Href } from "expo-router";
import { View, Text, Pressable, ScrollView, StyleSheet, Modal, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Menu, Bell, LockKeyhole, House, KeyRound, UserRound, Settings, CircleHelp, Mail, LogOut, X, ChevronRight, History } from "lucide-react-native";
import { COLORS } from "../constants/colors";
import { useVault } from "../context/VaultContext";

const navigation = [
  { label: "Home", icon: House, route: "/dashboard" },
  { label: "Password Vault", icon: KeyRound, route: "/password-vault" },
  { label: "Profile", icon: UserRound, route: "/profile" },
  { label: "Settings", icon: Settings, route: "/settings" },
  { label: "Help & Support", icon: CircleHelp, route: "/help" },
  { label: "Contact Us", icon: Mail, route: "/contact-us" },
] as const;

export default function Dashboard() {
  const { passwords, recentlyViewed, profile, resetSession, planConfig } = useVault();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState(false);
  const openVault = () => router.push("/password-vault");
  const navigate = (route: typeof navigation[number]["route"]) => {
    setMenuOpen(false);
    if (route === "/dashboard") return;
    router.push(route as Href);
  };
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <View style={styles.topbar}>
        <Pressable style={styles.iconButton} onPress={() => setMenuOpen(true)} accessibilityRole="button" accessibilityLabel="Open menu"><Menu size={24} color={COLORS.primary} /></Pressable>
        <Text style={styles.breadcrumb}>YOUR VAULT / HOME</Text>
        <Pressable style={styles.iconButton} onPress={() => setNotice(true)} accessibilityRole="button" accessibilityLabel="Notifications"><Bell size={20} color={COLORS.primary} /></Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>YOUR PRIVATE CORNER</Text>
        <Text style={styles.heading}>Welcome to your vault.</Text>
        <Text style={styles.subtitle}>Hello, {profile.name}. A little space for everything that matters.</Text>
        {notice && <View style={styles.notice}><Text style={[styles.subtitle, { flex: 1 }]}>No notifications in this demo.</Text><Pressable style={styles.iconButton} onPress={() => setNotice(false)} accessibilityLabel="Dismiss notice"><X size={18} color={COLORS.primary} /></Pressable></View>}
        <View style={styles.section}>
        
          <Pressable style={styles.fileCard} onPress={openVault} accessibilityRole="button" accessibilityLabel="Open Password Vault">
            <View style={styles.fileTop}>
              <View style={styles.fileIcon}><KeyRound size={24} color={COLORS.gold} /></View>
              <View style={styles.fileInfo}><Text style={styles.fileName}>Password Vault</Text><Text style={styles.count}>{passwords.length}/{planConfig.passwordLimit}</Text><Text style={styles.fileDetails}>Saved email credentials</Text></View>
              <ChevronRight size={20} color={COLORS.gold} />
            </View>
          </Pressable>
        </View>
        <View style={styles.section}>
          <Text style={styles.eyebrow}>RECENT ACTIVITY</Text>
          <View style={styles.sectionHeader}><Text style={[styles.sectionTitle, { flex: 1 }]}>Recently viewed passwords</Text><Pressable style={styles.iconButton} onPress={openVault}><Text style={styles.actionText}>View all</Text></Pressable></View>
          {recentlyViewed.length === 0 ? <View style={styles.fileCard}>
              <View style={styles.emptyActivity}>
                <History size={30} color={COLORS.gold} />
                <Text style={styles.fileName}>No recent activity</Text>
                <Text style={styles.emptyDescription}>Your recently viewed passwords will appear here.</Text>
              </View>
            </View> : recentlyViewed.slice(0, 5).map(entry => (
            <Pressable key={entry.id} style={styles.fileCard} onPress={openVault} accessibilityRole="button">
              <View style={styles.fileTop}><View style={styles.fileIcon}><KeyRound size={22} color={COLORS.gold} /></View><View style={styles.fileInfo}><Text style={styles.fileName}>{entry.website}</Text><Text style={styles.fileDetails}>{entry.username}</Text><Text style={styles.fileDetails}>••••••••••</Text></View><ChevronRight size={18} color={COLORS.gold} /></View>
            </Pressable>
          ))}
        </View>
        <Text style={styles.footerText}>Frontend demo — use sample credentials only.</Text>
      </ScrollView>
      <Modal visible={menuOpen} transparent animationType="fade" onRequestClose={() => setMenuOpen(false)}>
        <View style={styles.drawerOverlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setMenuOpen(false)} accessibilityLabel="Close menu" />
          <SafeAreaView style={styles.drawer}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.drawerHeader}><LockKeyhole size={23} color={COLORS.gold} /><Text style={styles.drawerBrand}>kavach<Text style={{ color: COLORS.gold }}>.</Text></Text><Pressable style={styles.iconButton} onPress={() => setMenuOpen(false)} accessibilityLabel="Close menu"><X size={22} color={COLORS.primary} /></Pressable></View>
              <View style={styles.planIndicator}><UserRound size={25} color={COLORS.gold} /><View style={{ flex: 1 }}><Text style={styles.fileName}>{profile.name}</Text></View></View>
              <Text style={styles.drawerLabel}>YOUR WORKSPACE</Text>
              {navigation.map(({ label, icon: Icon, route }) => <Pressable key={label} style={[styles.navItem, label === "Home" && styles.activeNav]} onPress={() => navigate(route)} accessibilityRole="button"><Icon size={19} color={label === "Home" ? COLORS.buttonText : COLORS.primary} /><Text style={[styles.navText, label === "Home" && styles.activeNavText]}>{label}</Text></Pressable>)}
              <View style={styles.drawerDivider} />
              <Pressable style={styles.navItem} onPress={() => { setMenuOpen(false); Alert.alert("Logout", "Are you sure you want to log out?", [{ text: "Cancel", style: "cancel" }, { text: "Logout", style: "destructive", onPress: () => { resetSession(); router.replace("/login"); } }]); }} accessibilityRole="button"><LogOut size={19} color={COLORS.primary} /><Text style={styles.navText}>Logout</Text></Pressable>
            </ScrollView>
          </SafeAreaView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  topbar: { minHeight: 60, paddingHorizontal: 18, flexDirection: "row", alignItems: "center", borderBottomWidth: 1, borderBottomColor: COLORS.border, gap: 8 },
  iconButton: { minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center" },
  breadcrumb: { flex: 1, fontFamily: "DMSans_600SemiBold", fontSize: 10, color: COLORS.muted, letterSpacing: 0.5 },
  content: { padding: 18, paddingBottom: 30, width: "100%", maxWidth: 720, alignSelf: "center" },
  eyebrow: { fontFamily: "DMSans_700Bold", fontSize: 10, letterSpacing: 1.7, color: COLORS.gold, marginBottom: 6 },
  heading: { fontFamily: "PlayfairDisplay_400Regular", fontSize: 28, lineHeight: 36, color: COLORS.primary },
  subtitle: { fontFamily: "DMSans_400Regular", fontSize: 13, lineHeight: 20, color: COLORS.muted, marginTop: 5 },
  notice: { flexDirection: "row", alignItems: "center", backgroundColor: "#f1ede3", borderRadius: 9, padding: 10, marginTop: 12 },
  section: { marginTop: 26 },
  emptyActivity: { alignItems: "center", paddingVertical: 22, paddingHorizontal: 8, gap: 8 },
  emptyDescription: { fontFamily: "DMSans_400Regular", fontSize: 12, lineHeight: 19, color: COLORS.muted, textAlign: "center" },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  sectionTitle: { fontFamily: "PlayfairDisplay_400Regular", fontSize: 22, color: COLORS.primary },
  actionText: { fontFamily: "DMSans_600SemiBold", fontSize: 12, color: COLORS.gold },
  fileCard: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 10, padding: 14, marginBottom: 10, backgroundColor: "#ffffff" },
  fileTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  fileIcon: { width: 43, height: 43, borderRadius: 8, backgroundColor: "#f1ede3", alignItems: "center", justifyContent: "center" },
  fileInfo: { flex: 1, minWidth: 0 },
  fileName: { fontFamily: "DMSans_600SemiBold", fontSize: 14, color: COLORS.primary },
  count: { fontFamily: "PlayfairDisplay_400Regular", fontSize: 27, color: COLORS.primary, marginTop: 4 },
  fileDetails: { fontFamily: "DMSans_400Regular", fontSize: 12, color: COLORS.muted, marginTop: 4 },
  footerText: { fontFamily: "DMSans_400Regular", fontSize: 11, color: COLORS.muted, marginTop: 18 },
  drawerOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.3)" },
  drawer: { width: "80%", maxWidth: 320, height: "100%", backgroundColor: "#f3f0e8", padding: 18 },
  drawerHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 24 },
  drawerBrand: { flex: 1, fontFamily: "PlayfairDisplay_600SemiBold", fontSize: 29, color: COLORS.primary },
  planIndicator: { flexDirection: "row", alignItems: "center", backgroundColor: "#e8e3d6", borderRadius: 9, padding: 13, gap: 10, marginBottom: 24 },
  drawerLabel: { fontFamily: "DMSans_700Bold", fontSize: 10, letterSpacing: 1.5, color: COLORS.muted, marginBottom: 12 },
  navItem: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 46, borderRadius: 7, paddingHorizontal: 12, marginBottom: 4 },
  navText: { flex: 1, fontFamily: "DMSans_500Medium", fontSize: 13, color: COLORS.primary },
  activeNav: { backgroundColor: COLORS.secondary },
  activeNavText: { color: COLORS.buttonText },
  drawerDivider: { height: 1, backgroundColor: COLORS.border, marginVertical: 22 },
});
