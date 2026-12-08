import { useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, Modal, TextInput, KeyboardAvoidingView, Platform, Keyboard, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { ArrowLeft, ShieldCheck, CircleHelp, Bug, MessageSquare, FileText, Info, ChevronRight, ChevronDown, X, Star, Send } from 'lucide-react-native';
import { COLORS } from '../constants/colors';
import { useVault } from '../context/VaultContext';

const faq = [
  { q: 'How do I add a password?', a: 'Open Password Vault from the sidebar and tap the plus button. Select an email provider, enter a valid email address and a dummy password, then tap Save.' },
  { q: 'How many passwords can I save?', a: 'Kavach supports one email credential. Delete the existing entry before adding another.' },
  { q: 'How do I edit or delete a password?', a: 'Open your saved entry in Password Vault and select Edit or Delete. Confirm deletion when prompted.' },
  { q: 'How do I view or copy a password?', a: 'Open your saved entry and use the eye icon to show or hide the password, or the copy icon to copy it.' },
  { q: 'How do I edit my profile?', a: 'Open Profile from the sidebar and tap Edit. Update your personal information, select your country code if adding a mobile number, and tap Save Changes. Changes are temporary in this demo.' },
  { q: 'Where are security and privacy options?', a: 'Open Profile and scroll below Personal Information. Security and Privacy options are listed there. Features requiring native or backend integration are not active in this demo.' },
  { q: 'How do I change app preferences?', a: 'Open Settings from the sidebar to access Notifications and Appearance. Notifications are a demo preference and appearance currently previews the theme on the Settings screen only.' },
  { q: 'Are my passwords encrypted?', a: 'No. This frontend demo keeps password entries in memory without encryption or permanent storage. Use only dummy credentials.' },
];

const sections = [
  { id: 'faq', title: 'Frequently Asked Questions', description: 'Find answers to common questions', Icon: CircleHelp },
  { id: 'report', title: 'Report an Issue', description: 'Report bugs or technical problems', Icon: Bug },
  { id: 'feedback', title: 'Send Feedback', description: 'Help us improve Kavach', Icon: MessageSquare },
  { id: 'privacy', title: 'Privacy Policy', description: 'Learn how your data is handled', Icon: ShieldCheck },
  { id: 'terms', title: 'Terms & Conditions', description: 'Read our terms of service', Icon: FileText },
  { id: 'about', title: 'About Kavach', description: 'Application information', Icon: Info },
] as const;
type Section = typeof sections[number];
const content: Record<Exclude<Section['id'], 'faq' | 'report' | 'feedback'>, string> = {
  privacy: 'The official privacy policy has not been published. In this development version, password entries and profile data are held in memory without application-level encryption or permanent storage. Use dummy data only.',
  terms: 'Official terms and conditions have not been published. Kavach is currently a development application and should not be used to store sensitive or production data.',
  about: 'Kavach is a personal vault application for managing one email credential. This mobile application is currently under development.',
};

const issueCategories = ['Technical issue', 'Login issue', 'Registration issue', 'Password Vault', 'Profile', 'Security & Privacy', 'Other'];
const feedbackCategories = ['Suggestion', 'Feature request', 'UI/UX improvement', 'General feedback', 'App performance'];

function SupportForm({ kind, email: initialEmail, onClose }: { kind: 'report' | 'feedback'; email: string; onClose: () => void }) {
  const report = kind === 'report';
  const categories = report ? issueCategories : feedbackCategories;
  const [email, setEmail] = useState(initialEmail);
  const [category, setCategory] = useState(categories[0]);
  const [picker, setPicker] = useState(false);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [rating, setRating] = useState(0);
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && !!message.trim() && (report ? !!title.trim() : rating > 0);
  const submit = () => {
    if (!valid) return;
    Keyboard.dismiss();
    Alert.alert('Demo validation completed', report ? 'Your report has not been sent. Support API integration is pending.' : 'Your feedback has not been sent. Support API integration is pending.');
  };
  return <SafeAreaView style={styles.safe}>
    <StatusBar style="dark" />
    <View style={styles.header}>
      <Pressable style={styles.iconButton} onPress={onClose} accessibilityRole="button" accessibilityLabel="Go back"><ArrowLeft size={24} color={COLORS.primary}/></Pressable>
      <Text style={[styles.cardTitle, { flex: 1 }]}>{report ? 'Report an Issue' : 'Send Feedback'}</Text>
      {report ? <Bug size={24} color={COLORS.gold}/> : <MessageSquare size={24} color={COLORS.gold}/>}
    </View>
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
        <Text style={styles.title}>{report ? 'Facing a problem?' : 'Share your experience.'}</Text>
        <Text style={styles.subtitle}>{report ? 'Tell us what went wrong so we can improve Kavach.' : 'Your feedback helps us make Kavach better.'}</Text>
        {!report && <View style={styles.ratingCard}>
          <Text style={styles.cardTitle}>How is your experience?</Text>
          <View style={styles.stars}>{[1,2,3,4,5].map(star => <Pressable key={star} style={styles.starButton} onPress={() => setRating(star)} accessibilityRole="button" accessibilityLabel={`${star} out of 5 stars`} accessibilityState={{selected: rating === star}}><Star size={30} color={COLORS.gold} fill={star <= rating ? COLORS.gold : 'none'}/></Pressable>)}</View>
          <Text style={styles.description}>{['Tap to rate','Very poor','Poor','Average','Good','Excellent'][rating]}</Text>
        </View>}
        <Text style={styles.fieldLabel}>Email address *</Text>
        <TextInput style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} maxLength={254} placeholder="Enter your email" placeholderTextColor={COLORS.muted} accessibilityLabel="Email address"/>
        <Text style={styles.fieldLabel}>{report ? 'Issue category *' : 'Feedback type *'}</Text>
        <Pressable style={styles.select} onPress={() => { Keyboard.dismiss(); setPicker(!picker); }} accessibilityRole="button" accessibilityState={{expanded: picker}} accessibilityLabel={`${report ? 'Issue category' : 'Feedback type'}: ${category}`}><Text style={[styles.cardTitle,{flex:1}]}>{category}</Text><ChevronDown size={18} color={COLORS.gold}/></Pressable>
        {picker && <View style={styles.options}>{categories.map(item => <Pressable key={item} style={styles.option} accessibilityRole="button" accessibilityState={{selected: item === category}} onPress={() => {setCategory(item);setPicker(false);}}><Text style={[styles.cardTitle,item === category && {color: COLORS.gold}]}>{item}</Text></Pressable>)}</View>}
        {report && <><Text style={styles.fieldLabel}>Issue title *</Text><TextInput style={styles.input} value={title} onChangeText={setTitle} maxLength={150} placeholder="Briefly describe the issue" placeholderTextColor={COLORS.muted} accessibilityLabel="Issue title"/></>}
        <Text style={styles.fieldLabel}>{report ? 'Detailed description *' : 'Your feedback *'}</Text>
        <TextInput style={[styles.input,styles.message]} value={message} onChangeText={setMessage} maxLength={3000} multiline textAlignVertical="top" placeholder={report ? 'Describe the problem and steps to reproduce it' : 'Tell us what you think...'} placeholderTextColor={COLORS.muted} accessibilityLabel={report ? 'Detailed description' : 'Your feedback'}/>
        <View style={styles.warning}><ShieldCheck size={20} color={COLORS.gold}/><Text style={[styles.description,{flex:1,marginTop:0}]}>Do not include passwords, recovery keys or sensitive information.</Text></View>
        <Pressable style={[styles.done,styles.submit,!valid && {opacity:0.45}]} disabled={!valid} accessibilityRole="button" accessibilityState={{disabled:!valid}} onPress={submit}><Send size={17} color={COLORS.buttonText}/><Text style={styles.doneText}>{report ? 'Submit Report' : 'Submit Feedback'}</Text></Pressable>
        <Text style={[styles.description,{textAlign:'center',marginTop:12}]}>Demo only. Messages are not transmitted.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}

export default function HelpScreen() {
  const { profile } = useVault();
  const [selected, setSelected] = useState<Section | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);
  const close = () => { setSelected(null); setExpanded(null); };
  if (selected?.id === 'report' || selected?.id === 'feedback') {
    return <SupportForm key={selected.id} kind={selected.id} email={profile.email || ''} onClose={close}/>;
  }
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Pressable style={styles.iconButton} onPress={() => router.canGoBack() ? router.back() : router.replace("/dashboard")} accessibilityRole="button" accessibilityLabel="Go back"><ArrowLeft size={24} color={COLORS.primary} /></Pressable>
        <Text style={styles.brand}>KAVACH</Text>
        <View style={styles.iconButton}><ShieldCheck size={24} color={COLORS.gold} /></View>
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Help & Support</Text>
        <Text style={styles.subtitle}>How can we help you today?</Text>
        <Text style={styles.label}>SUPPORT</Text>
        {sections.map(item => <Pressable key={item.id} style={styles.card} onPress={() => { setExpanded(null); setSelected(item); }} accessibilityRole="button">
          <View style={styles.iconTile}><item.Icon size={21} color={COLORS.gold} /></View>
          <View style={styles.cardText}><Text style={styles.cardTitle}>{item.title}</Text><Text style={styles.description}>{item.description}</Text></View>
          <ChevronRight size={18} color={COLORS.muted} />
        </Pressable>)}
      </ScrollView>
      <Modal visible={selected !== null} transparent animationType="fade" onRequestClose={close}>
        <View style={styles.overlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel="Close help topic" />
          <View style={styles.modal}>
            <View style={styles.modalHeader}><Text style={styles.modalTitle}>{selected?.title}</Text><Pressable style={styles.iconButton} onPress={close} accessibilityRole="button" accessibilityLabel="Close"><X size={23} color={COLORS.primary} /></Pressable></View>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              {selected?.id === 'faq' ? faq.map((item, index) => <View key={item.q} style={styles.faq}>
                <Pressable style={styles.question} onPress={() => setExpanded(expanded === index ? null : index)} accessibilityRole="button" accessibilityState={{ expanded: expanded === index }}><Text style={styles.questionText}>{item.q}</Text>{expanded === index ? <ChevronDown size={18} color={COLORS.gold} /> : <ChevronRight size={18} color={COLORS.gold} />}</Pressable>
                {expanded === index && <Text style={styles.answer}>{item.a}</Text>}
              </View>) : selected && (selected.id === 'privacy' || selected.id === 'terms' || selected.id === 'about') ? <Text style={styles.answer}>{content[selected.id]}</Text> : null}
            </ScrollView>
            <Pressable style={styles.done} onPress={close} accessibilityRole="button"><Text style={styles.doneText}>Close</Text></Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fieldLabel: { fontFamily: 'DMSans_600SemiBold', fontSize: 13, color: COLORS.primary, marginTop: 16, marginBottom: 8 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: COLORS.border, borderRadius: 9, minHeight: 48, padding: 13, fontFamily: 'DMSans_400Regular', fontSize: 14, color: COLORS.primary },
  select: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', borderWidth: 1, borderColor: COLORS.border, borderRadius: 9, minHeight: 48, padding: 13 },
  options: { backgroundColor: '#fff', borderWidth: 1, borderColor: COLORS.border, borderRadius: 9, marginTop: 5 },
  option: { minHeight: 44, padding: 12, justifyContent: 'center' },
  message: { minHeight: 140 },
  ratingCard: { backgroundColor: '#fff', borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 14, alignItems: 'center', gap: 8 },
  stars: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  starButton: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  warning: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#f1ede3', borderRadius: 9, padding: 12, marginTop: 16 },
  submit: { flexDirection: 'row', justifyContent: 'center', gap: 8, minHeight: 48 },
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  brand: { flex: 1, textAlign: 'center', fontFamily: 'PlayfairDisplay_600SemiBold', fontSize: 19, letterSpacing: 4, color: COLORS.gold },
  content: { padding: 20, paddingBottom: 36, width: '100%', maxWidth: 720, alignSelf: 'center' },
  title: { fontFamily: 'PlayfairDisplay_400Regular', fontSize: 28, color: COLORS.primary },
  subtitle: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: COLORS.muted, marginTop: 7, marginBottom: 24 },
  label: { fontFamily: 'DMSans_600SemiBold', fontSize: 11, letterSpacing: 1.4, color: COLORS.muted, marginBottom: 12 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, backgroundColor: '#fff', marginBottom: 10 },
  iconTile: { width: 42, height: 42, borderRadius: 10, backgroundColor: '#f1ede3', alignItems: 'center', justifyContent: 'center' },
  cardText: { flex: 1, minWidth: 0 },
  cardTitle: { fontFamily: 'DMSans_600SemiBold', fontSize: 15, color: COLORS.primary },
  description: { fontFamily: 'DMSans_400Regular', fontSize: 12, color: COLORS.muted, marginTop: 4, lineHeight: 18 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', alignItems: 'center', padding: 18 },
  modal: { width: '100%', maxWidth: 520, maxHeight: '85%', backgroundColor: COLORS.background, borderRadius: 18, padding: 18 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  modalTitle: { flex: 1, fontFamily: 'PlayfairDisplay_400Regular', fontSize: 22, color: COLORS.primary },
  faq: { borderBottomWidth: 1, borderBottomColor: COLORS.border, paddingVertical: 12 },
  question: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  questionText: { flex: 1, fontFamily: 'DMSans_600SemiBold', fontSize: 14, color: COLORS.primary },
  answer: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: COLORS.primary, lineHeight: 22, marginVertical: 8 },
  done: { backgroundColor: COLORS.button, borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 18 },
  doneText: { fontFamily: 'DMSans_600SemiBold', color: COLORS.buttonText, fontSize: 14 },
});
