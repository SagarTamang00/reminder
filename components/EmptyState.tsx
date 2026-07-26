import React from "react";
import {
  View,
  Text,
  StyleSheet,
} from "react-native";
import { colors } from "../constants/colors";

export default function EmptyState() {
  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>🧴</Text>
      </View>

      <Text style={styles.title}>
        No reminders yet
      </Text>

      <Text style={styles.description}>
        Add your first medicine reminder and
        we'll help you remember your daily care.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    paddingHorizontal: 35,
  },

  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 28,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },

  icon: {
    fontSize: 36,
  },

  title: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 8,
  },

  description: {
    textAlign: "center",
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
  },
});