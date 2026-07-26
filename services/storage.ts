import AsyncStorage from "@react-native-async-storage/async-storage";
import { Reminder } from "../types/reminder";

const STORAGE_KEY = "@face_care_reminders";

export const getReminders = async (): Promise<Reminder[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);

    if (!data) {
      return [];
    }

    const parsed = JSON.parse(data);

    if (!Array.isArray(parsed)) {
      return [];
    }

    // Sanitize items to avoid runtime errors on corrupted/incomplete data
    return parsed.map((item: any) => ({
      id: item.id || Date.now().toString(),
      name: item.name || "Untitled Care",
      times: Array.isArray(item.times) ? item.times : [],
      repeatType: item.repeatType === "selected" ? "selected" : "daily",
      days: Array.isArray(item.days) ? item.days : [],
      completedDates: Array.isArray(item.completedDates)
        ? item.completedDates
        : [],
      createdAt: item.createdAt || new Date().toISOString(),
    }));
  } catch (error) {
    console.error("Failed to load reminders:", error);
    return [];
  }
};

export const saveReminders = async (
  reminders: Reminder[]
): Promise<void> => {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(reminders)
    );
  } catch (error) {
    console.error("Failed to save reminders:", error);
  }
};

export const addReminder = async (
  reminder: Reminder
): Promise<void> => {
  const reminders = await getReminders();
  reminders.push(reminder);
  await saveReminders(reminders);
};

export const deleteReminder = async (
  id: string
): Promise<void> => {
  const reminders = await getReminders();
  const filtered = reminders.filter(
    (reminder) => reminder.id !== id
  );
  await saveReminders(filtered);
};

export const updateReminder = async (
  updatedReminder: Reminder
): Promise<void> => {
  const reminders = await getReminders();
  const updated = reminders.map((reminder) =>
    reminder.id === updatedReminder.id
      ? updatedReminder
      : reminder
  );
  await saveReminders(updated);
};