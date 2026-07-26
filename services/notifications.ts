import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === "web") {
    return false;
  }

  try {
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();

    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } =
        await Notifications.requestPermissionsAsync();

      finalStatus = status;
    }

    return finalStatus === "granted";
  } catch (error) {
    console.error("Error requesting notification permission:", error);
    return false;
  }
}

export async function scheduleDailyNotification(
  medicineName: string,
  hour: number,
  minute: number
): Promise<string | null> {
  if (Platform.OS === "web") {
    return null;
  }

  try {
    const permissionGranted =
      await requestNotificationPermission();

    if (!permissionGranted) {
      return null;
    }

    const notificationId =
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Time for your face care 🧴",
          body: `Don't forget to apply ${medicineName}.`,
          sound: "default",
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour,
          minute,
        },
      });

    return notificationId;
  } catch (error) {
    console.error("Error scheduling notification:", error);
    return null;
  }
}

export async function cancelNotification(
  notificationId?: string
): Promise<void> {
  if (Platform.OS === "web" || !notificationId) {
    return;
  }

  try {
    await Notifications.cancelScheduledNotificationAsync(
      notificationId
    );
  } catch (error) {
    console.error(`Error cancelling notification ${notificationId}:`, error);
  }
}

export async function scheduleMultipleNotifications(
  medicineName: string,
  times: {
    hour: number;
    minute: number;
  }[]
): Promise<string[]> {
  const notificationIds: string[] = [];

  for (const time of times) {
    const notificationId =
      await scheduleDailyNotification(
        medicineName,
        time.hour,
        time.minute
      );

    if (notificationId) {
      notificationIds.push(notificationId);
    }
  }

  return notificationIds;
}

export async function cancelAllNotificationsForReminder(
  notificationIds: string[]
): Promise<void> {
  if (Platform.OS === "web" || !notificationIds || notificationIds.length === 0) {
    return;
  }

  for (const notificationId of notificationIds) {
    await cancelNotification(notificationId);
  }
}

export async function getScheduledNotifications() {
  if (Platform.OS === "web") {
    return [];
  }

  try {
    return await Notifications.getAllScheduledNotificationsAsync();
  } catch (error) {
    console.error("Error getting scheduled notifications:", error);
    return [];
  }
}