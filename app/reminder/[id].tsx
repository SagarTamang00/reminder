import React, { useCallback, useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Reminder } from "../../types/reminder";
import { deleteReminder, getReminders } from "../../services/storage";
import { cancelAllNotificationsForReminder } from "../../services/notifications";
import { colors } from "../../constants/colors";

export default function ReminderDetailsScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [reminder, setReminder] = useState<Reminder | null>(null);

  const loadReminder = async () => {
    if (!id) return;
    const reminders = await getReminders();
    const foundReminder = reminders.find((item) => item.id === id);
    setReminder(foundReminder ?? null);
  };

  useFocusEffect(
    useCallback(() => {
      loadReminder();
    }, [id])
  );

  const performDelete = async () => {
    if (!reminder) return;
    const notificationIds = (reminder.times || [])
      .map((time) => time.notificationId)
      .filter((notifId): notifId is string => Boolean(notifId));

    await cancelAllNotificationsForReminder(notificationIds);
    await deleteReminder(reminder.id);
    router.replace("/");
  };

  const handleDelete = () => {
    if (!reminder) return;

    if (Platform.OS === "web") {
      if (
        window.confirm(
          `Delete "${reminder.name}" and all its reminder times?`
        )
      ) {
        performDelete();
      }
      return;
    }

    Alert.alert(
      "Delete reminder?",
      `Delete "${reminder.name}" and all its reminder times?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: performDelete,
        },
      ]
    );
  };

  if (!reminder) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Reminder not found.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingTop: Math.max(insets.top + 16, 40) },
        ]}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.backIcon}>‹</Text>
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Reminder</Text>

          <TouchableOpacity
            onPress={() => router.push(`/edit-reminder?id=${reminder.id}`)}
            style={styles.editButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.editText}>Edit</Text>
          </TouchableOpacity>
        </View>

        {/* Medicine */}
        <View style={styles.medicineHeader}>
          <View style={styles.medicineIcon}>
            <Text style={styles.medicineEmoji}>🧴</Text>
          </View>

          <Text style={styles.medicineName}>{reminder.name}</Text>

          <Text style={styles.medicineSubtitle}>
            {reminder.repeatType === "daily" ? "Every day" : "Selected days"}
          </Text>
        </View>

        {/* Reminder Times */}
        <Text style={styles.sectionLabel}>REMINDER TIMES</Text>

        {(reminder.times || []).map((time) => (
          <View key={time.id} style={styles.timeCard}>
            <View style={styles.timeIcon}>
              <Text>{time.hour < 12 ? "☀️" : "🌙"}</Text>
            </View>

            <View style={styles.timeContent}>
              <Text style={styles.timeText}>{time.time}</Text>
              <Text style={styles.timeSubtitle}>Daily reminder</Text>
            </View>

            <View style={styles.activeBadge}>
              <Text style={styles.activeText}>Active</Text>
            </View>
          </View>
        ))}

        {/* Weekly Progress */}
        <Text style={[styles.sectionLabel, styles.progressLabel]}>
          YOUR ROUTINE
        </Text>

        <View style={styles.progressCard}>
          <View style={styles.progressIcon}>
            <Text>✨</Text>
          </View>

          <View style={styles.progressContent}>
            <Text style={styles.progressTitle}>Stay consistent</Text>
            <Text style={styles.progressSubtitle}>
              Your reminders are scheduled every day.
            </Text>
          </View>
        </View>

        {/* Actions */}
        <TouchableOpacity
          style={styles.editActionButton}
          onPress={() => router.push(`/edit-reminder?id=${reminder.id}`)}
        >
          <Text style={styles.editActionButtonText}>Edit Reminder</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
          <Text style={styles.deleteButtonText}>Delete Reminder</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
    paddingBottom: 60,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
  loadingText: {
    fontSize: 15,
    color: colors.textSecondary,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 38,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  backIcon: {
    fontSize: 38,
    color: colors.primary,
    lineHeight: 38,
  },
  backText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.primary,
    marginLeft: 3,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: colors.text,
  },
  editButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  editText: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.primary,
  },
  medicineHeader: {
    alignItems: "center",
    marginBottom: 38,
  },
  medicineIcon: {
    width: 90,
    height: 90,
    borderRadius: 30,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 17,
  },
  medicineEmoji: {
    fontSize: 40,
  },
  medicineName: {
    fontSize: 27,
    fontWeight: "800",
    color: colors.text,
    textAlign: "center",
  },
  medicineSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 7,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.4,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  timeCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 17,
    backgroundColor: colors.card,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
  },
  timeIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  timeContent: {
    flex: 1,
    marginLeft: 14,
  },
  timeText: {
    fontSize: 17,
    fontWeight: "800",
    color: colors.text,
  },
  timeSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 3,
  },
  activeBadge: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 10,
  },
  activeText: {
    fontSize: 10,
    fontWeight: "800",
    color: colors.primary,
  },
  progressLabel: {
    marginTop: 28,
  },
  progressCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 18,
    borderRadius: 21,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  progressIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  progressContent: {
    flex: 1,
    marginLeft: 14,
  },
  progressTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.text,
  },
  progressSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
  editActionButton: {
    height: 55,
    borderRadius: 18,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 35,
  },
  editActionButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.primary,
  },
  deleteButton: {
    height: 50,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 15,
  },
  deleteButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.danger,
  },
});