import React from "react";
import { Platform } from "react-native";
import WebTimePickerModal from "./TimePickerModal.web";
import NativeTimePickerModal from "./TimePickerModal.native";

type TimePickerModalProps = {
  visible: boolean;
  initialDate?: Date;
  onConfirm: (selectedDate: Date) => void;
  onCancel: () => void;
};

export default function TimePickerModal(props: TimePickerModalProps) {
  if (Platform.OS === "web") {
    return <WebTimePickerModal {...props} />;
  }
  return <NativeTimePickerModal {...props} />;
}
