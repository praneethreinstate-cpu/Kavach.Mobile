import { useState } from "react";
import { View, Text, Pressable, ScrollView, StyleSheet, Switch, useColorScheme } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import { ArrowLeft, Settings as Gear, LockKeyhole, Bell, Palette } from "lucide-react-native";
import { COLORS } from "../constants/colors";

const THEMES = ["Light", "Dark", "System"] as const;
type Appearance = typeof THEMES[number];

export default function Settings() {
  const [appearance, setAppearance] = useState<Appearance>("Light");
  const [notifications, setNotifications] = useState(true);
  const systemTheme = useColorScheme();
  const dark = appearance === "Dark" || (appearance === "System" && systemTheme === "dark");
  const bg = dark ? "#17271f" : COLORS.background;
  const fg = dark ? "#faf8f3" : COLORS.primary;
  const muted = dark ? "#c4c9bc" : COLORS.muted;
  const border = dark ? "#506052" : COLORS.border;
  const line = () => <View style={[s.line, { backgroundColor: border }]} />;
  const cardStyle = [s.card, { borderColor: border }];
  return (
    <SafeAreaView style={[s.safe, { backgroundColor: bg }]}>
      <StatusBar style={dark ? "light" : "dark"} />
      <View style={[s.top, { borderColor: border }]}>
        <Pressable style={s.iconButton} onPress={() => router.canGoBack() ? router.back() : router.replace("/dashboard")} accessibilityRole="button" accessibilityLabel="Go back"><ArrowLeft size={23} color={fg} /></Pressable>
        <Text style={[s.text, s.flex, { color: fg }]}>Settings</Text><Gear size={22} color={COLORS.gold} />
      </View>
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <Text style={[s.title, { color: fg }]}>Settings</Text>
        <Text style={[s.desc, { color: muted }]}>Customize your app experience.</Text>
        <Text style={s.label}>APP PREFERENCES</Text>
        <View style={cardStyle}>
          <View style={s.row}><Bell size={21} color={COLORS.gold}/><View style={s.flex}><Text style={[s.text, { color: fg }]}>Notifications</Text><Text style={[s.desc, { color: muted }]}>Demo preference only</Text></View><Switch value={notifications} onValueChange={setNotifications} trackColor={{ false: "#aaa99f", true: COLORS.gold }} accessibilityLabel="Demo notification preference"/></View>
          {line()}<View style={s.row}><Palette size={21} color={COLORS.gold}/><View style={s.flex}><Text style={[s.text, { color: fg }]}>Appearance</Text><Text style={[s.desc, { color: muted }]}>Settings screen theme preview</Text></View></View>
          <View style={[s.segment, { borderColor: border }]}>{THEMES.map(theme => <Pressable key={theme} style={[s.segmentItem, appearance === theme && { backgroundColor: COLORS.button }]} onPress={() => setAppearance(theme)} accessibilityRole="radio" accessibilityState={{ checked: appearance === theme }}><Text style={[s.text, { color: appearance === theme ? COLORS.buttonText : fg }]}>{theme}</Text></Pressable>)}</View>
        </View>
        <View style={s.footer}><LockKeyhole size={25} color={COLORS.gold}/><Text style={[s.brandTitle, { color: fg }]}>kavach<Text style={{ color: COLORS.gold }}>.</Text></Text><Text style={[s.desc, { color: muted }]}>Frontend demo</Text><Text style={[s.desc, { color: muted }]}>Your privacy. Your control.</Text></View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1 }, top: { minHeight: 60, paddingHorizontal: 18, flexDirection: "row", alignItems: "center", gap: 12, borderBottomWidth: 1 },
  iconButton: { minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center" },
  content: { padding: 18, paddingBottom: 35, gap: 13, width: "100%", maxWidth: 720, alignSelf: "center", flexGrow: 1 }, flex: { flex: 1, minWidth: 0 },
  title: { fontSize: 30, fontFamily: "PlayfairDisplay_400Regular" }, brandTitle: { fontSize: 23, fontFamily: "PlayfairDisplay_400Regular" },
  text: { fontSize: 14, fontFamily: "DMSans_600SemiBold" }, desc: { fontSize: 12, lineHeight: 19, fontFamily: "DMSans_400Regular" },
  label: { color: COLORS.gold, fontSize: 10, letterSpacing: 1.4, fontFamily: "DMSans_700Bold", marginTop: 12 },
  card: { borderWidth: 1, borderRadius: 12, padding: 14, gap: 12 }, row: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 44 }, line: { height: 1 },
  segment: { flexDirection: "row", borderWidth: 1, borderRadius: 9, padding: 3, gap: 3 }, segmentItem: { flex: 1, minHeight: 40, alignItems: "center", justifyContent: "center", borderRadius: 6 },
  footer: { alignItems: "center", gap: 5, paddingVertical: 24, marginTop: 48 },
});
