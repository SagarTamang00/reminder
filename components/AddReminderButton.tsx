import React from "react";
import {
  TouchableOpacity,
  Text,
  StyleSheet,
} from "react-native";
import { router } from "expo-router";
import { colors } from "../constants/colors";

export default function AddReminderButton() {
  return (
    <TouchableOpacity
      style={styles.button}
      onPress={() => router.push("/add-reminder")}
      activeOpacity={0.8}
    >
      <Text style={styles.plus}>+</Text>

      <Text style={styles.text}>
        Add Reminder
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 58,
    borderRadius: 20,
    backgroundColor: colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,

    shadowColor: colors.primary,
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 5,
  },

  plus: {
    color: colors.white,
    fontSize: 26,
    fontWeight: "300",
  },

  text: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "700",
  },
});