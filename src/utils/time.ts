export function formatGameTime(minute: number): string {
  const totalMinutes = minute % 1440;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const hh = hours.toString().padStart(2, '0');
  const mm = minutes.toString().padStart(2, '0');
  return `${hh}:${mm}`;
}

export function minuteOfHour(hour: number): number {
  return hour * 60;
}
