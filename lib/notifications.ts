import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function requestPermission(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

/**
 * Schedule a daily reminder for a habit at the given time (HH:mm).
 * identifier should be unique per habit (e.g. habit id).
 */
export async function scheduleHabitReminder(
  identifier: string,
  habitName: string,
  timeHHmm: string
): Promise<void> {
  const granted = await requestPermission();
  if (!granted) return;

  await Notifications.cancelScheduledNotificationAsync(identifier);

  const [hours, minutes] = timeHHmm.split(':').map(Number);
  await Notifications.scheduleNotificationAsync({
    identifier,
    content: {
      title: 'VPrime',
      body: `Reminder: ${habitName}`,
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: hours,
      minute: minutes,
    },
  });
}

export async function cancelHabitReminder(identifier: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(identifier);
}
