import React from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { router } from "expo-router";

import { Reminder } from "../types/reminder";
import { colors } from "../constants/colors";

type ReminderCardProps = {
  reminder: Reminder;
  completed?: boolean;
  onComplete?: () => void;
  onDelete?: () => void;
};

export default function ReminderCard({
  reminder,
  completed,
  onComplete,
}: ReminderCardProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      style={[
        styles.card,
        completed && styles.cardCompleted,
      ]}
      onPress={() =>
        router.push(
          `/reminder/${reminder.id}`
        )
      }
    >
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onComplete}
        style={[
          styles.iconContainer,
          completed && styles.iconContainerCompleted,
        ]}
      >
        <Text style={styles.icon}>
          {completed ? "✓" : "🧴"}
        </Text>
      </TouchableOpacity>

      <View style={styles.content}>
        <Text
          style={[
            styles.name,
            completed && styles.textCompleted,
          ]}
        >
          {reminder.name}
        </Text>

        <View style={styles.timesContainer}>
          {reminder.times.map((time) => (
            <View
              key={time.id}
              style={styles.timeBadge}
            >
              <Text style={styles.timeText}>
                {time.hour < 12
                  ? "☀️"
                  : "🌙"}{" "}
                {time.time}
              </Text>
            </View>
          ))}
        </View>

        <Text style={styles.repeat}>
          {reminder.repeatType === "daily"
            ? "Every day"
            : "Selected days"}
        </Text>
      </View>

      <Text style={styles.chevron}>
        ›
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: 24,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardCompleted: {
    opacity: 0.85,
    backgroundColor: "#F2F5F3",
  },
  iconContainer: {
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  iconContainerCompleted: {
    backgroundColor: colors.primary,
  },
  icon: {
    fontSize: 24,
    color: colors.white,
  },
  content: {
    flex: 1,
    marginLeft: 15,
  },
  name: {
    fontSize: 17,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 8,
  },
  textCompleted: {
    textDecorationLine: "line-through",
    color: colors.textSecondary,
  },
  timesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  timeBadge: {
    backgroundColor: colors.background,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  timeText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  repeat: {
    fontSize: 11,
    color: colors.textLight,
    marginTop: 7,
  },
  chevron: {
    fontSize: 28,
    color: colors.textLight,
    marginLeft: 8,
  },
});