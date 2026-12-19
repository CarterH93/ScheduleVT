import { Day, VTCourseStructure } from "../Backend/Types";
import { stringSchedule, VTCourse } from "../Backend/VTClasses";

export function courseLabel(course: VTCourseStructure) {
  return course instanceof VTCourse ? `${course.subject} ${course.courseNumber}` : course.name;
}

// Collapse recurring meetings for display only. Favorites keep their original text format.
export function meetingSummary(course: VTCourseStructure) {
  const groups = new Map<string, string[]>();
  for (const day of Object.values(Day)) {
    const meetings = course.schedule[day];
    if (!meetings?.size) continue;
    if (meetings.size > 1 || day === Day.Arranged) return stringSchedule(course);
    for (const { start, end } of Array.from(meetings)) {
      const time = `${start.toString(true)} – ${end.toString(true)}`;
      groups.set(time, [...(groups.get(time) ?? []), day.slice(0, 3)]);
    }
  }
  return (
    Array.from(groups, ([time, days]) => `${days.join(", ")} · ${time}`).join(" / ") ||
    "No scheduled times"
  );
}
