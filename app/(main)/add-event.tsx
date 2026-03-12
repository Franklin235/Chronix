import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { createEvent } from "../../src/db/repositories/eventRepository";
import { useAuthStore, useEventStore } from "../../src/stores";

type EventType     = "birthday" | "other";
type EventCategory = "travel" | "pro" | "unique" | "annual";

export default function AddEventScreen() {
  const insets     = useSafeAreaInsets();
  const user       = useAuthStore((state) => state.user);
  const loadEvents = useEventStore((state) => state.loadEvents);

  // Form state
  const [eventType, setEventType]       = useState<EventType>("other");
  const [title, setTitle]               = useState("");
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [category, setCategory]         = useState<EventCategory | null>(null);
  const [repeatYearly, setRepeatYearly] = useState(false);
  const [note, setNote]                 = useState("");
  const [errors, setErrors]             = useState<Record<string, string>>({});
  const [loading, setLoading]           = useState(false);
  const [showSuccess, setShowSuccess]   = useState(false);

  const CATEGORIES: { key: EventCategory; label: string; emoji: string }[] = [
    { key: "travel", label: "Voyage", emoji: "✈" },
    { key: "pro",    label: "Pro",    emoji: "💼" },
    { key: "unique", label: "Unique", emoji: "🔵" },
    { key: "annual", label: "Annuel", emoji: "↺" },
  ];

  // Changer le type — met à jour repeatYearly automatiquement
  const handleTypeChange = (newType: EventType) => {
    setEventType(newType);
    setRepeatYearly(newType === "birthday");
  };

  // Validation
  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!title.trim()) {
      newErrors.title = "Le titre est obligatoire";
    } else if (title.trim().length > 100) {
      newErrors.title = "Le titre ne peut pas dépasser 100 caractères";
    }

    if (!selectedDate) {
      newErrors.date = "La date est obligatoire";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Date picker
  const handleDateChange = (event: any, date?: Date) => {
    if (Platform.OS === "android") setShowDatePicker(false);
    if (date) setSelectedDate(date);
  };

  // Submit
  const handleSubmit = async () => {
    if (!validate()) return;
    if (!user?.id) return;

    try {
      setLoading(true);

      createEvent(user.id, {
        title: title.trim(),
        type: eventType,
        event_date: selectedDate!.toISOString().split("T")[0],
        ...(eventType === "other" && category ? { category } : {}),
        repeat_yearly: repeatYearly,
        note: note.trim() || undefined,
      });

      loadEvents(user.id);

      // Banner succès
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        router.back();
      }, 1200);
    } catch (error) {
      console.error("Error creating event:", error);
      setErrors({ submit: "Impossible de créer l'événement" });
    } finally {
      setLoading(false);
    }
  };

  const canSubmit = title.trim().length > 0 && !!selectedDate;

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar style="light" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {eventType === "birthday" ? "Nouvel anniversaire" : "Nouvel événement"}
        </Text>
        <TouchableOpacity
          onPress={handleSubmit}
          disabled={!canSubmit || loading}
          activeOpacity={0.7}
        >
          <Text style={[styles.headerAction, (!canSubmit || loading) && { opacity: 0.4 }]}>
            {loading ? "..." : "Sauvegarder"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* BANNER SUCCÈS */}
      {showSuccess && (
        <View style={styles.successBanner}>
          <Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />
          <Text style={styles.successText}>Événement créé ✓</Text>
        </View>
      )}

      {/* ERREUR SUBMIT */}
      {errors.submit && (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle" size={18} color="#FFFFFF" />
          <Text style={styles.errorBannerText}>{errors.submit}</Text>
        </View>
      )}

      {/* FORM */}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.formContainer}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >

          {/* TYPE D'ÉVÉNEMENT */}
          <View style={styles.fieldGroup}>
            {/* ✅ Apostrophe directe — pas d'entité HTML */}
            <Text style={styles.label}>TYPE D&rsquo;ÉVÉNEMENT</Text>
            <View style={styles.typeGrid}>
              <TouchableOpacity
                style={[
                  styles.typeButton,
                  eventType === "birthday" && styles.typeButtonBirthday,
                ]}
                onPress={() => handleTypeChange("birthday")}
                activeOpacity={0.7}
              >
                <Text style={styles.typeEmoji}>🎂</Text>
                <Text style={[
                  styles.typeLabel,
                  eventType === "birthday" && styles.typeLabelActive,
                ]}>
                  Anniversaire
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.typeButton,
                  eventType === "other" && styles.typeButtonOther,
                ]}
                onPress={() => handleTypeChange("other")}
                activeOpacity={0.7}
              >
                <Text style={styles.typeEmoji}>📅</Text>
                <Text style={[
                  styles.typeLabel,
                  eventType === "other" && styles.typeLabelActive,
                ]}>
                  Autre événement
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* TITRE */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>TITRE</Text>
            {/* ✅ alignItems: center sur les inputs simples */}
            <View style={[styles.inputWrapper, errors.title && styles.inputError]}>
              <Ionicons
                name={eventType === "birthday" ? "people-outline" : "calendar-outline"}
                size={20}
                color="#6366F1"
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder={
                  eventType === "birthday"
                    ? "Prénom Nom"
                    : "Ex: Conférence Tech..."
                }
                placeholderTextColor="#6B7280"
                value={title}
                onChangeText={(t) => {
                  setTitle(t);
                  if (errors.title) setErrors((e) => ({ ...e, title: "" }));
                }}
                maxLength={100}
              />
            </View>
            <View style={styles.charCounter}>
              <Text style={styles.charCounterText}>{title.length}/100</Text>
              {errors.title && (
                <Text style={styles.errorText}>{errors.title}</Text>
              )}
            </View>
          </View>

          {/* DATE */}
          <View style={styles.fieldGroup}>
            {/* ✅ Apostrophe directe */}
            <Text style={styles.label}>DATE DE L&rsquo;ÉVÉNEMENT</Text>
            <TouchableOpacity
              style={[styles.dateInput, errors.date && styles.inputError]}
              onPress={() => setShowDatePicker(true)}
              activeOpacity={0.7}
            >
              <Ionicons
                name="calendar-outline"
                size={20}
                color="#6366F1"
                style={styles.inputIcon}
              />
              <Text style={[
                styles.dateInputText,
                !selectedDate && styles.dateInputPlaceholder,
              ]}>
                {selectedDate
                  ? selectedDate.toLocaleDateString("fr-FR", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })
                  : "Choisir une date"}
              </Text>
              <Ionicons name="chevron-forward" size={18} color="#6B7280" />
            </TouchableOpacity>
            {errors.date && (
              <Text style={styles.errorText}>{errors.date}</Text>
            )}
          </View>

          {/* DATE PICKER */}
          {showDatePicker && (
            <DateTimePicker
              value={selectedDate || new Date()}
              mode="date"
              display="default"
              onChange={handleDateChange}
            />
          )}

          {/* [BIRTHDAY] RÉPÉTITION ANNUELLE — non modifiable */}
          {eventType === "birthday" && (
            <View style={styles.fieldGroup}>
              <View style={styles.switchRow}>
                <View style={styles.switchLabel}>
                  <Text style={styles.switchLabelMain}>↺ Se répète chaque année</Text>
                  <Text style={styles.switchLabelSub}>
                    Les anniversaires se répètent automatiquement
                  </Text>
                </View>
                <Switch
                  value={true}
                  disabled={true}
                  trackColor={{ false: "#FFFFFF15", true: "#EF4444" }}
                  thumbColor="#FFFFFF"
                  style={styles.switch}
                />
              </View>
            </View>
          )}

          {/* [OTHER] CATÉGORIE */}
          {eventType === "other" && (
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>CATÉGORIE (optionnel)</Text>
              <View style={styles.categoryGrid}>
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat.key}
                    style={[
                      styles.categoryChip,
                      category === cat.key && styles.categoryChipActive,
                    ]}
                    onPress={() => setCategory(category === cat.key ? null : cat.key)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.categoryEmoji}>{cat.emoji}</Text>
                    <Text style={[
                      styles.categoryLabel,
                      category === cat.key && styles.categoryLabelActive,
                    ]}>
                      {cat.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* [OTHER] RÉPÉTITION ANNUELLE — modifiable */}
          {eventType === "other" && (
            <View style={styles.fieldGroup}>
              <View style={styles.switchRow}>
                <View style={styles.switchLabel}>
                  <Text style={styles.switchLabelMain}>↺ Se répète chaque année</Text>
                </View>
                <Switch
                  value={repeatYearly}
                  onValueChange={setRepeatYearly}
                  trackColor={{ false: "#FFFFFF15", true: "#4F46E5" }}
                  thumbColor="#FFFFFF"
                  style={styles.switch}
                />
              </View>
            </View>
          )}

          {/* NOTE */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>NOTE (optionnel)</Text>
            {/* ✅ alignItems: flex-start uniquement sur la note */}
            <View style={[styles.inputWrapper, styles.noteWrapper]}>
              <Ionicons
                name="document-text-outline"
                size={20}
                color="#6366F1"
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.noteInput}
                placeholder="Ajouter une note..."
                placeholderTextColor="#6B7280"
                value={note}
                onChangeText={setNote}
                multiline
                maxLength={200}
                textAlignVertical="top"
              />
            </View>
            <View style={styles.charCounter}>
              <Text style={styles.charCounterText}>{note.length}/200</Text>
            </View>
          </View>

          <View style={{ height: 100 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* SUBMIT BUTTON */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 16 }]}>
        <TouchableOpacity
          style={[
            styles.submitButton,
            eventType === "birthday" && styles.submitButtonBirthday,
            !canSubmit && styles.submitButtonDisabled,
          ]}
          onPress={handleSubmit}
          disabled={!canSubmit || loading}
          activeOpacity={0.85}
        >
          <Text style={styles.submitButtonText}>
            {eventType === "birthday"
              ? "🎂 Ajouter l'anniversaire"
              : "📅 Créer l'événement"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#07071A",
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#07071A",
    borderBottomWidth: 1,
    borderBottomColor: "#FFFFFF10",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  headerAction: {
    fontSize: 15,
    fontWeight: "600",
    color: "#6366F1",
  },

  // Banners
  successBanner: {
    backgroundColor: "#10B981",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 10,
  },
  successText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  errorBanner: {
    backgroundColor: "#EF4444",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 10,
  },
  errorBannerText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },

  // Form
  formContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },

  // Field
  fieldGroup: {
    marginBottom: 24,
    gap: 8,
  },
  label: {
    fontSize: 11,
    fontWeight: "700",
    color: "#6B7280",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },

  // Type Grid
  typeGrid: {
    flexDirection: "row",
    gap: 12,
  },
  typeButton: {
    flex: 1,
    backgroundColor: "#14133A",
    borderWidth: 1.5,
    borderColor: "#FFFFFF12",
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    gap: 8,
  },
  typeButtonBirthday: {
    backgroundColor: "#EF444420",
    borderColor: "#EF444440",
  },
  typeButtonOther: {
    backgroundColor: "#4F46E520",
    borderColor: "#4F46E540",
  },
  typeEmoji: {
    fontSize: 28,
  },
  typeLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#9CA3AF",
  },
  typeLabelActive: {
    color: "#FFFFFF",
  },

  // ✅ inputWrapper — padding vertical, pas de height fixe
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#14133A",
    borderWidth: 1.5,
    borderColor: "#FFFFFF12",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 10,
  },
  inputError: {
    borderColor: "#EF4444",
  },
  inputIcon: {
    width: 20,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: "#FFFFFF",
    fontWeight: "500",
  },

  // Char counter
  charCounter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 4,
  },
  charCounterText: {
    fontSize: 11,
    color: "#6B7280",
  },
  errorText: {
    fontSize: 11,
    color: "#EF4444",
  },

  // Date Input
  dateInput: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#14133A",
    borderWidth: 1.5,
    borderColor: "#FFFFFF12",
    borderRadius: 14,
    height: 52,
    paddingHorizontal: 14,
    gap: 10,
  },
  dateInputText: {
    flex: 1,
    fontSize: 15,
    color: "#FFFFFF",
    fontWeight: "500",
  },
  dateInputPlaceholder: {
    color: "#6B7280",
  },

  // Category Grid
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  categoryChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#14133A",
    borderWidth: 1.5,
    borderColor: "#FFFFFF12",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 6,
  },
  categoryChipActive: {
    backgroundColor: "#4F46E520",
    borderColor: "#4F46E5",
  },
  categoryEmoji: {
    fontSize: 16,
  },
  categoryLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#9CA3AF",
  },
  categoryLabelActive: {
    color: "#FFFFFF",
  },

  // Switch Row
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#14133A",
    borderWidth: 1.5,
    borderColor: "#FFFFFF12",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 52,
  },
  switchLabel: {
    flex: 1,
    gap: 4,
  },
  switchLabelMain: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  switchLabelSub: {
    fontSize: 12,
    color: "#6B7280",
  },
  switch: {
    marginLeft: 10,
  },

  // ✅ Note — alignItems flex-start uniquement ici
  noteWrapper: {
    alignItems: "flex-start",
    minHeight: 100,
    paddingVertical: 14,
  },
  noteInput: {
    flex: 1,
    fontSize: 15,
    color: "#FFFFFF",
    fontWeight: "500",
    width: "100%",
    minHeight: 70,
  },

  // Submit Button
  bottomBar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: "#07071A",
    borderTopWidth: 1,
    borderTopColor: "#FFFFFF10",
  },
  submitButton: {
    backgroundColor: "#4F46E5",
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center",
  },
  submitButtonBirthday: {
    backgroundColor: "#EF4444",
  },
  submitButtonDisabled: {
    opacity: 0.4,
  },
  submitButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});