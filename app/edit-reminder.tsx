import React, { useEffect, useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Reminder, ReminderTime } from "../types/reminder";
import { getReminders, updateReminder } from "../services/storage";
import {
  cancelAllNotificationsForReminder,
  scheduleMultipleNotifications,
} from "../services/notifications";
import { colors } from "../constants/colors";

export default function EditReminderScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [reminder, setReminder] = useState<Reminder | null>(null);
  const [name, setName] = useState("");
  const [times, setTimes] = useState<ReminderTime[]>([]);
  const [showPicker, setShowPicker] = useState(false);
  const [selectedTime, setSelectedTime] = useState(new Date());

  useEffect(() => {
    const fetchReminder = async () => {
      if (!id) return;
      const reminders = await getReminders();
      const found = reminders.find((item) => item.id === id);
      if (found) {
        setReminder(found);
        setName(found.name);
        setTimes(found.times || []);
      }
    };
    fetchReminder();
  }, [id]);

  const handleAddTime = () => {
    setShowPicker(true);
  };

  const handleTimeChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === "android") {
      setShowPicker(false);
    }

    if (event.type === "dismissed" || !selectedDate) {
      setShowPicker(false);
      return;
    }

    setShowPicker(false);

    const newTime: ReminderTime = {
      id: Date.now().toString(),
      hour: selectedDate.getHours(),
      minute: selectedDate.getMinutes(),
      time: selectedDate.toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
      }),
    };

    setTimes((previousTimes) => [...previousTimes, newTime]);
  };

  const handleRemoveTime = (timeId: string) => {
    setTimes((previousTimes) =>
      previousTimes.filter((time) => time.id !== timeId)
    );
  };

  const handleSave = async () => {
    if (!reminder) return;

    if (!name.trim()) {
      if (Platform.OS === "web") {
        window.alert("Please enter the name of your medicine.");
      } else {
        Alert.alert(
          "Medicine name required",
          "Please enter the name of your medicine."
        );
      }
      return;
    }

    if (times.length === 0) {
      if (Platform.OS === "web") {
        window.alert("Please add at least one reminder time.");
      } else {
        Alert.alert(
          "Add a reminder time",
          "Please add at least one reminder time."
        );
      }
      return;
    }

    // 1. Cancel old notifications
    const oldNotificationIds = (reminder.times || [])
      .map((t) => t.notificationId)
      .filter((notifId): notifId is string => Boolean(notifId));

    await cancelAllNotificationsForReminder(oldNotificationIds);

    // 2. Schedule new notifications
    const newNotificationIds = await scheduleMultipleNotifications(
      name.trim(),
      times
    );

    const updatedTimes = times.map((time, index) => ({
      ...time,
      notificationId: newNotificationIds[index],
    }));

    // 3. Save updated reminder
    const updatedReminder: Reminder = {
      ...reminder,
      name: name.trim(),
      times: updatedTimes,
    };

    await updateReminder(updatedReminder);

    if (Platform.OS === "web") {
      window.alert(`"${name}" has been updated successfully. 🎉`);
      router.back();
    } else {
      Alert.alert(
        "Reminder updated 🎉",
        `"${name}" has been updated successfully.`,
        [
          {
            text: "Done",
            onPress: () => router.back(),
          },
        ]
      );
    }
  };

  if (!reminder) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading reminder details...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: Math.max(insets.top + 16, 40) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.back}>‹</Text>
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Edit Reminder</Text>

          <View style={styles.headerSpace} />
        </View>

        {/* Icon */}
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>🧴</Text>
        </View>

        {/* Name */}
        <Text style={styles.label}>MEDICINE / PRODUCT NAME</Text>

        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="e.g. Face Medicine"
          placeholderTextColor={colors.textLight}
          style={styles.input}
        />

        {/* Reminder Times */}
        <Text style={[styles.label, styles.timesLabel]}>REMINDER TIMES</Text>

        {times.map((time) => (
          <View key={time.id} style={styles.timeCard}>
            <View style={styles.timeIcon}>
              <Text>{time.hour < 12 ? "☀️" : "🌙"}</Text>
            </View>

            <Text style={styles.timeText}>{time.time}</Text>

            <TouchableOpacity
              onPress={() => handleRemoveTime(time.id)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text style={styles.removeText}>×</Text>
            </TouchableOpacity>
          </View>
        ))}

        {/* Add Time */}
        <TouchableOpacity style={styles.addTimeButton} onPress={handleAddTime}>
          <Text style={styles.addTimeText}>+ Add another time</Text>
        </TouchableOpacity>

        {showPicker && (
          <DateTimePicker
            value={selectedTime}
            mode="time"
            is24Hour={false}
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={handleTimeChange}
          />
        )}

        {/* Repeat */}
        <Text style={[styles.label, styles.repeatLabel]}>REPEAT</Text>

        <View style={styles.repeatCard}>
          <Text style={styles.repeatIcon}>🔄</Text>
          <View>
            <Text style={styles.repeatTitle}>Every day</Text>
            <Text style={styles.repeatSubtitle}>You'll be reminded daily</Text>
          </View>
        </View>

        {/* Save */}
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Save Changes</Text>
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
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
  loadingText: {
    color: colors.textSecondary,
    fontSize: 15,
  },
  content: {
    padding: 20,
    paddingBottom: 50,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 35,
  },
  back: {
    fontSize: 38,
    color: colors.primary,
    lineHeight: 38,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
  },
  headerSpace: {
    width: 25,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 28,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primaryLight,
    marginBottom: 35,
  },
  icon: {
    fontSize: 36,
  },
  label: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.4,
    color: colors.textSecondary,
    marginBottom: 10,
  },
  input: {
    height: 58,
    borderRadius: 18,
    backgroundColor: colors.card,
    paddingHorizontal: 18,
    fontSize: 16,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
  },
  timesLabel: {
    marginTop: 30,
  },
  timeCard: {
    height: 62,
    borderRadius: 18,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    marginBottom: 10,
  },
  timeIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  timeText: {
    flex: 1,
    marginLeft: 13,
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  removeText: {
    fontSize: 28,
    color: colors.danger,
  },
  addTimeButton: {
    paddingVertical: 15,
  },
  addTimeText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: "700",
  },
  repeatLabel: {
    marginTop: 20,
  },
  repeatCard: {
    padding: 18,
    borderRadius: 18,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
  },
  repeatIcon: {
    fontSize: 22,
    marginRight: 14,
  },
  repeatTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  repeatSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 3,
  },
  saveButton: {
    height: 58,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 35,
  },
  saveButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "800",
  },
});
