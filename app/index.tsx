import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  RefreshControl,
  Platform,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import ReminderCard from "../components/ReminderCard";
import AddReminderButton from "../components/AddReminderButton";
import EmptyState from "../components/EmptyState";

import {
  getReminders,
  deleteReminder,
  updateReminder,
} from "../services/storage";

import { Reminder } from "../types/reminder";
import { colors } from "../constants/colors";

export default function HomeScreen() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const insets = useSafeAreaInsets();

  const today = new Date().toISOString().split("T")[0];

  const loadReminders = async () => {
    const data = await getReminders();

    data.sort((a, b) => {
      const getEarliestMinutes = (r: Reminder) => {
        if (!r.times || r.times.length === 0) return Infinity;
        return Math.min(...r.times.map((t) => t.hour * 60 + t.minute));
      };
      return getEarliestMinutes(a) - getEarliestMinutes(b);
    });

    setReminders(data);
  };

  useFocusEffect(
    useCallback(() => {
      loadReminders();
    }, [])
  );

  const refresh = async () => {
    setRefreshing(true);
    await loadReminders();
    setRefreshing(false);
  };

  const handleComplete = async (reminder: Reminder) => {
    const completedDates = reminder.completedDates || [];
    const isCompleted = completedDates.includes(today);

    const updatedReminder: Reminder = {
      ...reminder,
      completedDates: isCompleted
        ? completedDates.filter((date) => date !== today)
        : [...completedDates, today],
    };

    await updateReminder(updatedReminder);
    await loadReminders();
  };

  const handleDelete = (reminder: Reminder) => {
    if (Platform.OS === "web") {
      if (window.confirm(`Remove "${reminder.name}" from your reminders?`)) {
        deleteReminder(reminder.id).then(() => loadReminders());
      }
      return;
    }

    Alert.alert(
      "Delete reminder?",
      `Remove "${reminder.name}" from your reminders?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await deleteReminder(reminder.id);
            await loadReminders();
          },
        },
      ]
    );
  };

  const completedCount = reminders.filter((reminder) =>
    reminder.completedDates?.includes(today)
  ).length;

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: Math.max(insets.top + 16, 50) },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={colors.primary}
          />
        }
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Your daily care</Text>
            <Text style={styles.title}>Stay consistent ✨</Text>
          </View>

          <View style={styles.progress}>
            <Text style={styles.progressNumber}>{completedCount}</Text>
            <Text style={styles.progressLabel}>/ {reminders.length}</Text>
          </View>
        </View>

        <View style={styles.todayCard}>
          <View style={styles.todayTextContainer}>
            <Text style={styles.todayLabel}>TODAY</Text>
            <Text style={styles.todayText}>
              {completedCount === reminders.length && reminders.length > 0
                ? "Everything done! 🎉"
                : "Take a little time for yourself."}
            </Text>
          </View>
          <Text style={styles.heart}>♡</Text>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Today's reminders</Text>
          <Text style={styles.count}>
            {reminders.length}{" "}
            {reminders.length === 1 ? "reminder" : "reminders"}
          </Text>
        </View>

        {reminders.length === 0 ? (
          <EmptyState />
        ) : (
          reminders.map((reminder) => (
            <ReminderCard
              key={reminder.id}
              reminder={reminder}
              completed={reminder.completedDates?.includes(today)}
              onComplete={() => handleComplete(reminder)}
              onDelete={() => handleDelete(reminder)}
            />
          ))
        )}

        <View style={styles.buttonWrapper}>
          <AddReminderButton />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },
  greeting: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 5,
  },
  title: {
    fontSize: 27,
    fontWeight: "800",
    color: colors.text,
  },
  progress: {
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
  progressNumber: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.primary,
  },
  progressLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 5,
  },
  todayCard: {
    backgroundColor: colors.primary,
    borderRadius: 26,
    padding: 24,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 30,
  },
  todayTextContainer: {
    flex: 1,
    marginRight: 10,
  },
  todayLabel: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.5,
    color: "#DCE8DF",
    marginBottom: 8,
  },
  todayText: {
    color: colors.white,
    fontSize: 17,
    fontWeight: "700",
  },
  heart: {
    fontSize: 42,
    color: "#DCE8DF",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: colors.text,
  },
  count: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  buttonWrapper: {
    marginTop: 15,
  },
});