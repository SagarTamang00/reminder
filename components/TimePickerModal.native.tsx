import React, { useState, useEffect } from "react";
import {
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { colors } from "../constants/colors";

type TimePickerModalProps = {
  visible: boolean;
  initialDate?: Date;
  onConfirm: (selectedDate: Date) => void;
  onCancel: () => void;
};

export default function TimePickerModal({
  visible,
  initialDate,
  onConfirm,
  onCancel,
}: TimePickerModalProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(
    initialDate || new Date()
  );

  useEffect(() => {
    setSelectedDate(initialDate || new Date());
  }, [initialDate, visible]);

  if (!visible) return null;

  // --- ANDROID NATIVE PICKER ---
  if (Platform.OS === "android") {
    return (
      <DateTimePicker
        value={selectedDate}
        mode="time"
        is24Hour={false}
        display="default"
        onChange={(event, date) => {
          if (event.type === "set" && date) {
            onConfirm(date);
          } else {
            onCancel();
          }
        }}
      />
    );
  }

  // --- IOS MODAL SPINNER PICKER ---
  return (
    <Modal transparent visible={visible} animationType="slide">
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={onCancel}
      >
        <TouchableOpacity style={styles.iosModalContent} activeOpacity={1}>
          <View style={styles.iosHeader}>
            <TouchableOpacity onPress={onCancel}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Select Time</Text>
            <TouchableOpacity onPress={() => onConfirm(selectedDate)}>
              <Text style={styles.doneBtnText}>Done</Text>
            </TouchableOpacity>
          </View>

          <DateTimePicker
            value={selectedDate}
            mode="time"
            is24Hour={false}
            display="spinner"
            textColor={colors.text}
            onChange={(_, date) => {
              if (date) setSelectedDate(date);
            }}
            style={styles.iosPicker}
          />
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  iosModalContent: {
    width: "100%",
    maxWidth: 520,
    backgroundColor: colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 40,
    paddingTop: 16,
    paddingHorizontal: 20,
  },
  iosHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: colors.text,
  },
  cancelBtnText: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.textSecondary,
  },
  doneBtnText: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.primary,
  },
  iosPicker: {
    height: 200,
  },
});
