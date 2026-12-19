import { ClassTime, Day, HourMinute, ScheduleType, VTCourseStructure } from "./Types";
import { stringSchedule } from "./VTClasses";

// Keep the existing Firestore text format readable by older clients.
export function formatFavorite(courses: VTCourseStructure[]): string {
  return courses.map((course) =>
    `Name: ${course.name}    CRN: ${course.id} \n Schedule: ${stringSchedule(course)}\n\n`
  ).join("");
}

function parseTime(value: string): HourMinute | null {
  const match = /^(1[0-2]|[1-9]):([0-5]\d) (AM|PM)$/.exec(value);
  if (!match) return null;
  return new HourMinute(Number(match[1]), Number(match[2]), match[3]);
}

function parseMeetings(value: string): ScheduleType | null {
  const days = Object.values(Day);
  const schedule = Object.fromEntries(
    days.map((day) => [day, new Set<ClassTime>()])
  ) as ScheduleType;
  if (value === "No scheduled times") return schedule;

  for (const group of value.split("; ")) {
    const day = days.find((name) => group.startsWith(`${name}: `));
    if (!day) return null;
    for (const range of group.slice(day.length + 2).split(", ")) {
      const times = range.split(" - ");
      if (times.length !== 2) return null;
      const start = parseTime(times[0]);
      const end = parseTime(times[1]);
      if (!start || !end) return null;
      schedule[day].add({ start, end });
    }
  }
  return schedule;
}

// Earlier favorites put the schedule on the same line as the CRN.
export function parseFavorite(value: string): VTCourseStructure[] | null {
  const courses: VTCourseStructure[] = [];
  for (const entry of value.trim().split(/\r?\n\s*\r?\n/)) {
    const match = /^Name: (.*?)\s+CRN: (\d+)\s+Schedule: (.+)$/.exec(entry);
    if (!match) return null;
    const schedule = parseMeetings(match[3]);
    if (!schedule) return null;
    courses.push({ name: match[1], id: Number(match[2]), schedule });
  }
  return courses;
}
