// Web implementation for notifications service (no-op stubs to prevent expo-notifications web warnings)

export async function requestNotificationPermission(): Promise<boolean> {
  return false;
}

export async function scheduleDailyNotification(
  _medicineName: string,
  _hour: number,
  _minute: number
): Promise<string | null> {
  return null;
}

export async function cancelNotification(_notificationId?: string): Promise<void> {
  return;
}

export async function scheduleMultipleNotifications(
  _medicineName: string,
  _times: { hour: number; minute: number }[]
): Promise<string[]> {
  return [];
}

export async function cancelAllNotificationsForReminder(
  _notificationIds: string[]
): Promise<void> {
  return;
}

export async function getScheduledNotifications(): Promise<any[]> {
  return [];
}
