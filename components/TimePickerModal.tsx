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

  // Web state for manual hour, minute, am/pm selection
  const [webHour, setWebHour] = useState<number>(
    (initialDate || new Date()).getHours() % 12 || 12
  );
  const [webMinute, setWebMinute] = useState<number>(
    (initialDate || new Date()).getMinutes()
  );
  const [webIsPm, setWebIsPm] = useState<boolean>(
    (initialDate || new Date()).getHours() >= 12
  );

  useEffect(() => {
    const d = initialDate || new Date();
    setSelectedDate(d);
    setWebHour(d.getHours() % 12 || 12);
    setWebMinute(d.getMinutes());
    setWebIsPm(d.getHours() >= 12);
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

  // --- WEB TIME PICKER MODAL ---
  if (Platform.OS === "web") {
    const handleWebConfirm = () => {
      let finalHour = webHour % 12;
      if (webIsPm) finalHour += 12;
      const resultDate = new Date();
      resultDate.setHours(finalHour, webMinute, 0, 0);
      onConfirm(resultDate);
    };

    return (
      <Modal transparent visible={visible} animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={onCancel}
        >
          <TouchableOpacity style={styles.webModalContent} activeOpacity={1}>
            <Text style={styles.modalTitle}>Select Reminder Time</Text>

            {/* Time Controls */}
            <View style={styles.webTimeRow}>
              {/* Hour selector */}
              <View style={styles.webSelectorGroup}>
                <Text style={styles.webSelectorLabel}>HOUR</Text>
                <View style={styles.webControlButtons}>
                  <TouchableOpacity
                    style={styles.webStepBtn}
                    onPress={() =>
                      setWebHour((prev) => (prev === 12 ? 1 : prev + 1))
                    }
                  >
                    <Text style={styles.webStepText}>▲</Text>
                  </TouchableOpacity>
                  <Text style={styles.webTimeValue}>
                    {webHour.toString().padStart(2, "0")}
                  </Text>
                  <TouchableOpacity
                    style={styles.webStepBtn}
                    onPress={() =>
                      setWebHour((prev) => (prev === 1 ? 12 : prev - 1))
                    }
                  >
                    <Text style={styles.webStepText}>▼</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <Text style={styles.webColon}>:</Text>

              {/* Minute selector */}
              <View style={styles.webSelectorGroup}>
                <Text style={styles.webSelectorLabel}>MINUTE</Text>
                <View style={styles.webControlButtons}>
                  <TouchableOpacity
                    style={styles.webStepBtn}
                    onPress={() =>
                      setWebMinute((prev) => (prev + 5 >= 60 ? 0 : prev + 5))
                    }
                  >
                    <Text style={styles.webStepText}>▲</Text>
                  </TouchableOpacity>
                  <Text style={styles.webTimeValue}>
                    {webMinute.toString().padStart(2, "0")}
                  </Text>
                  <TouchableOpacity
                    style={styles.webStepBtn}
                    onPress={() =>
                      setWebMinute((prev) => (prev - 5 < 0 ? 55 : prev - 5))
                    }
                  >
                    <Text style={styles.webStepText}>▼</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* AM / PM Toggle */}
              <View style={styles.webSelectorGroup}>
                <Text style={styles.webSelectorLabel}>AM / PM</Text>
                <View style={styles.amPmContainer}>
                  <TouchableOpacity
                    style={[
                      styles.amPmBtn,
                      !webIsPm && styles.amPmBtnActive,
                    ]}
                    onPress={() => setWebIsPm(false)}
                  >
                    <Text
                      style={[
                        styles.amPmText,
                        !webIsPm && styles.amPmTextActive,
                      ]}
                    >
                      AM
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.amPmBtn,
                      webIsPm && styles.amPmBtnActive,
                    ]}
                    onPress={() => setWebIsPm(true)}
                  >
                    <Text
                      style={[
                        styles.amPmText,
                        webIsPm && styles.amPmTextActive,
                      ]}
                    >
                      PM
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Actions */}
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmBtn}
                onPress={handleWebConfirm}
              >
                <Text style={styles.confirmBtnText}>Set Time</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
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
  iosPicker: {
    height: 200,
  },
  webModalContent: {
    width: "90%",
    maxWidth: 420,
    backgroundColor: colors.card,
    borderRadius: 24,
    padding: 24,
    alignSelf: "center",
    marginBottom: "auto",
    marginTop: "auto",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
    textAlign: "center",
    marginBottom: 20,
  },
  webTimeRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 25,
    gap: 12,
  },
  webSelectorGroup: {
    alignItems: "center",
  },
  webSelectorLabel: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  webControlButtons: {
    alignItems: "center",
    backgroundColor: colors.background,
    borderRadius: 14,
    padding: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  webStepBtn: {
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  webStepText: {
    fontSize: 12,
    color: colors.primary,
  },
  webTimeValue: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
    marginVertical: 4,
  },
  webColon: {
    fontSize: 26,
    fontWeight: "800",
    color: colors.textSecondary,
    marginTop: 18,
  },
  amPmContainer: {
    height: 94,
    justifyContent: "center",
    gap: 6,
  },
  amPmBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  amPmBtnActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  amPmText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.textSecondary,
  },
  amPmTextActive: {
    color: colors.white,
  },
  modalActions: {
    flexDirection: "row",
    gap: 12,
  },
  cancelBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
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
  confirmBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmBtnText: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.white,
  },
});
