import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Modal,
  Pressable,
} from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// ─── Modals de sélection ──────────────────────────────────
const ACCENT_COLORS = [
  { label: 'Violet (défaut)', value: '#4F46E5' },
  { label: 'Indigo',          value: '#6366F1' },
  { label: 'Bleu',            value: '#3B82F6' },
  { label: 'Teal',            value: '#14B8A6' },
  { label: 'Vert',            value: '#10B981' },
  { label: 'Orange',          value: '#F97316' },
];

const TEXT_SIZES = [
  { label: 'Petite',   value: 'small' },
  { label: 'Normale',  value: 'normal' },
  { label: 'Grande',   value: 'large' },
  { label: 'Très grande', value: 'xlarge' },
];

const AUTO_LOCK_OPTIONS = [
  { label: '1 minute',  value: 1 },
  { label: '2 minutes', value: 2 },
  { label: '5 minutes', value: 5 },
  { label: '10 minutes',value: 10 },
  { label: '30 minutes',value: 30 },
];

// ─── Composant SettingItem ────────────────────────────────
function SettingItem({
  emoji,
  emojiBg,
  label,
  sub,
  hasToggle,
  toggleValue,
  onToggle,
  hasArrow,
  onPress,
  labelColor,
}: {
  emoji: string;
  emojiBg: string;
  label: string;
  sub: string;
  hasToggle?: boolean;
  toggleValue?: boolean;
  onToggle?: (v: boolean) => void;
  hasArrow?: boolean;
  onPress?: () => void;
  labelColor?: string;
}) {
  return (
    <TouchableOpacity
      style={styles.settingItem}
      onPress={onPress}
      activeOpacity={hasToggle ? 1 : 0.75}
      disabled={!onPress && !hasToggle}
    >
      <View style={[styles.settingIconBox, { backgroundColor: emojiBg }]}>
        <Text style={styles.settingEmoji}>{emoji}</Text>
      </View>

      <View style={styles.settingTexts}>
        <Text style={[styles.settingLabel, labelColor ? { color: labelColor } : {}]}>
          {label}
        </Text>
        <Text style={styles.settingSub}>{sub}</Text>
      </View>

      {hasToggle && (
        <Switch
          value={toggleValue}
          onValueChange={onToggle}
          trackColor={{ false: '#FFFFFF20', true: '#4F46E5' }}
          thumbColor="#FFFFFF"
        />
      )}
      {hasArrow && (
        <Ionicons name="chevron-forward" size={16} color="#4B5563" />
      )}
    </TouchableOpacity>
  );
}

// ─── Composant Section ────────────────────────────────────
function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionCard}>{children}</View>
    </View>
  );
}

// ─── Modal de sélection générique ────────────────────────
function SelectModal({
  visible,
  title,
  options,
  activeValue,
  onSelect,
  onClose,
  showDot,
}: {
  visible: boolean;
  title: string;
  options: { label: string; value: any }[];
  activeValue: any;
  onSelect: (v: any) => void;
  onClose: () => void;
  showDot?: boolean;
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <Pressable style={styles.modalContainer}>
          <View style={styles.modalHandle} />
          <Text style={styles.modalTitle}>{title}</Text>
          {options.map(opt => (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.modalOption,
                opt.value === activeValue && styles.modalOptionActive,
              ]}
              onPress={() => { onSelect(opt.value); onClose(); }}
              activeOpacity={0.75}
            >
              {showDot && (
                <View style={[styles.colorDot, { backgroundColor: opt.value }]} />
              )}
              <Text style={[
                styles.modalOptionText,
                opt.value === activeValue && styles.modalOptionTextActive,
              ]}>
                {opt.label}
              </Text>
              {opt.value === activeValue && (
                <Ionicons name="checkmark" size={18} color="#4F46E5" />
              )}
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={styles.modalCancel} onPress={onClose} activeOpacity={0.7}>
            <Text style={styles.modalCancelText}>Annuler</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// ─── Écran principal ──────────────────────────────────────
export default function Settings() {
  const insets = useSafeAreaInsets();

  // États
  const [darkMode, setDarkMode]               = useState(true);
  const [accentColor, setAccentColor]         = useState('#4F46E5');
  const [textSize, setTextSize]               = useState('normal');
  const [pinEnabled, setPinEnabled]           = useState(true);
  const [autoLock, setAutoLock]               = useState(2);
  const [notifActive, setNotifActive]         = useState(true);
  const [taskReminders, setTaskReminders]     = useState(true);
  const [syncEnabled, setSyncEnabled]         = useState(true);

  // Modals
  const [showAccentModal, setShowAccentModal] = useState(false);
  const [showTextModal, setShowTextModal]     = useState(false);
  const [showLockModal, setShowLockModal]     = useState(false);

  // Labels affichés
  const accentLabel = ACCENT_COLORS.find(c => c.value === accentColor)?.label ?? 'Violet (défaut)';
  const textLabel   = TEXT_SIZES.find(t => t.value === textSize)?.label ?? 'Normale';
  const lockLabel   = AUTO_LOCK_OPTIONS.find(o => o.value === autoLock)?.label ?? '2 minutes';

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar style="light" />

      {/* ── TOPBAR ── */}
      <View style={styles.topBar}>
        <Text style={styles.pageTitle}>Paramètres</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ── APPARENCE ── */}
        <Section title="APPARENCE">
          <SettingItem
            emoji="🌙"
            emojiBg="#3730A320"
            label="Mode sombre"
            sub={darkMode ? 'Thème sombre activé' : 'Thème clair activé'}
            hasToggle
            toggleValue={darkMode}
            onToggle={setDarkMode}
          />
          <View style={styles.itemDivider} />
          <SettingItem
            emoji="🎨"
            emojiBg="#F59E0B20"
            label="Couleur d'accent"
            sub={accentLabel}
            hasArrow
            onPress={() => setShowAccentModal(true)}
          />
          <View style={styles.itemDivider} />
          <SettingItem
            emoji="🔤"
            emojiBg="#6366F120"
            label="Taille du texte"
            sub={textLabel}
            hasArrow
            onPress={() => setShowTextModal(true)}
          />
        </Section>

        {/* ── SÉCURITÉ ── */}
        <Section title="SÉCURITÉ">
          <SettingItem
            emoji="🔐"
            emojiBg="#4F46E520"
            label="Verrouillage par PIN"
            sub={pinEnabled ? 'Code à 6 chiffres · Activé' : 'Désactivé'}
            hasToggle
            toggleValue={pinEnabled}
            onToggle={setPinEnabled}
            labelColor={pinEnabled ? '#6366F1' : undefined}
          />
          <View style={styles.itemDivider} />
          <SettingItem
            emoji="⏱"
            emojiBg="#F59E0B20"
            label="Verrouillage auto"
            sub={`Après ${lockLabel} d'inactivité`}
            hasArrow
            onPress={() => setShowLockModal(true)}
          />
          <View style={styles.itemDivider} />
          <SettingItem
            emoji="🗝"
            emojiBg="#EF444420"
            label="Changer le PIN"
            sub="Modifier votre code actuel"
            hasArrow
            onPress={() => router.push('/pin')}
          />
        </Section>

        {/* ── NOTIFICATIONS ── */}
        <Section title="NOTIFICATIONS">
          <SettingItem
            emoji="🔔"
            emojiBg="#10B98120"
            label="Notifications actives"
            sub="Toutes les alertes"
            hasToggle
            toggleValue={notifActive}
            onToggle={setNotifActive}
          />
          <View style={styles.itemDivider} />
          <SettingItem
            emoji="⏰"
            emojiBg="#EF444420"
            label="Rappels de tâches"
            sub="30 min avant"
            hasToggle
            toggleValue={taskReminders}
            onToggle={setTaskReminders}
          />
        </Section>

        {/* ── DONNÉES ── */}
        <Section title="DONNÉES">
          <SettingItem
            emoji="☁️"
            emojiBg="#14B8A620"
            label="Sync. Firebase"
            sub={syncEnabled ? 'Activée · Dernière synchro il y a 2 min' : 'Désactivée'}
            hasToggle
            toggleValue={syncEnabled}
            onToggle={setSyncEnabled}
          />
          <View style={styles.itemDivider} />
          <SettingItem
            emoji="🗄"
            emojiBg="#6366F120"
            label="Archivage auto"
            sub="Après 1 an"
            hasArrow
            onPress={() => {}}
          />
        </Section>

        <View style={{ height: 60 }} />
      </ScrollView>

      {/* ── MODALS ── */}
      <SelectModal
        visible={showAccentModal}
        title="Couleur d'accent"
        options={ACCENT_COLORS}
        activeValue={accentColor}
        onSelect={setAccentColor}
        onClose={() => setShowAccentModal(false)}
        showDot
      />
      <SelectModal
        visible={showTextModal}
        title="Taille du texte"
        options={TEXT_SIZES}
        activeValue={textSize}
        onSelect={setTextSize}
        onClose={() => setShowTextModal(false)}
      />
      <SelectModal
        visible={showLockModal}
        title="Verrouillage auto"
        options={AUTO_LOCK_OPTIONS}
        activeValue={autoLock}
        onSelect={setAutoLock}
        onClose={() => setShowLockModal(false)}
      />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#07071A',
  },

  // TopBar
  topBar: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 12,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  // Scroll
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
    gap: 20,
  },

  // Section
  section: {
    gap: 8,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6B7280',
    letterSpacing: 1.4,
    marginLeft: 4,
  },
  sectionCard: {
    backgroundColor: '#14133A',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FFFFFF0E',
    overflow: 'hidden',
  },

  // Setting item
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  settingIconBox: {
    width: 40,
    height: 40,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingEmoji: {
    fontSize: 20,
  },
  settingTexts: {
    flex: 1,
    gap: 3,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  settingSub: {
    fontSize: 12,
    color: '#6B7280',
  },
  itemDivider: {
    height: 1,
    backgroundColor: '#FFFFFF08',
    marginHorizontal: 16,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: '#000000BB',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#0F0E2A',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 36,
    gap: 8,
    borderTopWidth: 1,
    borderColor: '#FFFFFF10',
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#FFFFFF30',
    alignSelf: 'center',
    marginBottom: 10,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#14133A',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FFFFFF10',
    paddingVertical: 13,
    paddingHorizontal: 16,
  },
  modalOptionActive: {
    borderColor: '#4F46E5',
    backgroundColor: '#4F46E518',
  },
  modalOptionText: {
    flex: 1,
    fontSize: 14,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  modalOptionTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  colorDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
  },
  modalCancel: {
    alignItems: 'center',
    paddingVertical: 14,
    backgroundColor: '#14133A',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FFFFFF10',
    marginTop: 4,
  },
  modalCancelText: {
    color: '#9CA3AF',
    fontSize: 15,
    fontWeight: '600',
  },
});