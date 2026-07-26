import { Platform } from "react-native";
import * as WebNotifications from "./notifications.web";
import * as NativeNotifications from "./notifications.native";

const isWeb = Platform.OS === "web";

export const requestNotificationPermission = isWeb
  ? WebNotifications.requestNotificationPermission
  : NativeNotifications.requestNotificationPermission;

export const scheduleDailyNotification = isWeb
  ? WebNotifications.scheduleDailyNotification
  : NativeNotifications.scheduleDailyNotification;

export const cancelNotification = isWeb
  ? WebNotifications.cancelNotification
  : NativeNotifications.cancelNotification;

export const scheduleMultipleNotifications = isWeb
  ? WebNotifications.scheduleMultipleNotifications
  : NativeNotifications.scheduleMultipleNotifications;

export const cancelAllNotificationsForReminder = isWeb
  ? WebNotifications.cancelAllNotificationsForReminder
  : NativeNotifications.cancelAllNotificationsForReminder;

export const getScheduledNotifications = isWeb
  ? WebNotifications.getScheduledNotifications
  : NativeNotifications.getScheduledNotifications;