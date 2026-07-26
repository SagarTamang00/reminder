export type RepeatType = "daily" | "selected";

export type ReminderTime = {
  id: string;
  hour: number;
  minute: number;
  time: string;
  notificationId?: string;
};

export type Reminder = {
  id: string;

  name: string;

  times: ReminderTime[];

  repeatType: RepeatType;

  days: number[];

  completedDates: string[];

  createdAt: string;
};