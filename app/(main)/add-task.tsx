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
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { createTask } from "../../src/db/repositories/taskRepository";
import { useAuthStore, useTaskStore } from "../../src/stores";

type TaskFrequency = "daily" | "weekly" | "monthly" | "yearly";

export default function AddTaskScreen() {
  const insets = useSafeAreaInsets();
  const user = useAuthStore((state) => state.user);
  const loadTasks = useTaskStore((state) => state.loadTasks);

  // Form state
  const [title, setTitle] = useState("");
  const [frequency, setFrequency] = useState<TaskFrequency>("daily");
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const FREQUENCY_OPTIONS: {
    key: TaskFrequency;
    label: string;
    emoji: string;
  }[] = [
    { key: "daily",   label: "Quotidien",    emoji: "📅" },
    { key: "weekly",  label: "Hebdomadaire", emoji: "📆" },
    { key: "monthly", label: "Mensuel",      emoji: "🗓" },
    { key: "yearly",  label: "Annuel",       emoji: "📅" },
  ];

  // Validators
  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!title.trim()) {
      newErrors.title = "Le titre est obligatoire";
    } else if (title.trim().length > 100) {
      newErrors.title = "Le titre ne peut pas dépasser 100 caractères";
    }

    if (!frequency) {
      newErrors.frequency = "La fréquence est obligatoire";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Date picker handler
  const handleDateChange = (event: any, date?: Date) => {
    if (Platform.OS === "android") {
      setShowDatePicker(false);
    }
    if (date) {
      setSelectedDate(date);
    }
  };

  // Submit
  const handleSubmit = async () => {
    if (!validate()) return;
    if (!user?.id) return;

    try {
      setLoading(true);

      createTask(user.id, {
        title: title.trim(),
        frequency,
        scheduled_at: selectedDate ? selectedDate.toISOString() : undefined,
        note: note.trim() || undefined,
      });

      loadTasks(user.id);

      // Banner succès
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        router.back();
      }, 1200);
    } catch (error) {
      console.error("Error creating task:", error);
      setErrors({ submit: "Impossible de créer la tâche" });
    } finally {
      setLoading(false);
    }
  };

  const canSubmit = title.trim().length > 0 && !!frequency;

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar style="light" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nouvelle tâche</Text>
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
          <Text style={styles.successText}>Tâche créée ✓</Text>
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
          {/* TITRE */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>TITRE</Text>
            <View style={[styles.inputWrapper, errors.title && styles.inputError]}>
              {/* ✅ Icône corrigée : person-outline */}
              <Ionicons
                name="person-outline"
                size={20}
                color="#6366F1"
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Ex: Préparer la réunion..."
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

          {/* FRÉQUENCE */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>FRÉQUENCE</Text>
            <View style={styles.frequencyGrid}>
              {FREQUENCY_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt.key}
                  style={[
                    styles.frequencyButton,
                    frequency === opt.key && styles.frequencyButtonActive,
                  ]}
                  onPress={() => setFrequency(opt.key)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.frequencyEmoji}>{opt.emoji}</Text>
                  <Text
                    style={[
                      styles.frequencyLabel,
                      frequency === opt.key && styles.frequencyLabelActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {errors.frequency && (
              <Text style={styles.errorText}>{errors.frequency}</Text>
            )}
          </View>

          {/* DATE PRÉVUE */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>DATE PRÉVUE (optionnel)</Text>
            <TouchableOpacity
              style={styles.dateInput}
              onPress={() => setShowDatePicker(true)}
              activeOpacity={0.7}
            >
              <Ionicons
                name="calendar-outline"
                size={20}
                color="#6366F1"
                style={styles.inputIcon}
              />
              <Text
                style={[
                  styles.dateInputText,
                  !selectedDate && styles.dateInputPlaceholder,
                ]}
              >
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

          {/* NOTE */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>NOTE (optionnel)</Text>
            {/* ✅ inputWrapper sans height fixe pour la note */}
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
          style={[styles.submitButton, !canSubmit && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          // ✅ Vérifie titre ET fréquence
          disabled={!canSubmit || loading}
          activeOpacity={0.85}
        >
          <Text style={styles.submitButtonText}>✓ Créer la tâche</Text>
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

  // ✅ inputWrapper sans height fixe — padding vertical à la place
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

  // Frequency Grid
  frequencyGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  frequencyButton: {
    flex: 1,
    minWidth: "48%",
    backgroundColor: "#14133A",
    borderWidth: 1.5,
    borderColor: "#FFFFFF12",
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    gap: 8,
  },
  frequencyButtonActive: {
    backgroundColor: "#4F46E520",
    borderColor: "#4F46E5",
  },
  frequencyEmoji: {
    fontSize: 24,
  },
  frequencyLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#9CA3AF",
  },
  frequencyLabelActive: {
    color: "#FFFFFF",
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

  // ✅ Note — alignItems flex-start + minHeight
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
  submitButtonDisabled: {
    opacity: 0.4,
  },
  submitButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});