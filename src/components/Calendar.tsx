import { CalendarDays } from "lucide-react";
import { CalendarEvent, DaySchedule, ScheduleTheme, ScheduleView } from "react-schedule-view";
import { VTCourseStructure, Day } from "../Backend/Types";
import { courseLabel } from "./meetingSummary";
import styles from "./Calendar.module.css";

const weekdays = [Day.Monday, Day.Tuesday, Day.Wednesday, Day.Thursday, Day.Friday];
const colors = ["#8b2649", "#276a70", "#a04e1d", "#604b9c", "#2d6098", "#4c6b35"];

export function courseColor(index: number) {
  return colors[index % colors.length];
}

function time(value: number) {
  const minutes = Math.round(value * 60);
  const hour = Math.floor(minutes / 60);
  return `${hour % 12 || 12}:${String(minutes % 60).padStart(2, "0")} ${hour % 24 < 12 ? "AM" : "PM"}`;
}

function range(start: number, end: number) {
  return `${time(start)} – ${time(end)}`;
}

function EventTile({ event }: { event: CalendarEvent & { label?: string } }) {
  return (
    <div className={styles.event} title={`${event.title} · ${event.description}`}>
      <strong>{event.label ?? event.title}</strong>
      <span>{event.description}</span>
    </div>
  );
}

const theme: ScheduleTheme = {
  hourHeight: "54px",
  minorGridlinesPerHour: 0,
  timeRangeFormatter: range,
  timeFormatter: (hour) => `${hour % 12 || 12} ${hour % 24 < 12 ? "AM" : "PM"}`,
  defaultTileColor: colors[0],
  customTileComponent: EventTile,
  style: {
    root: { fontSize: "0.8125rem", padding: "0 0 8px", gridAutoRows: "12px" },
    dayLabels: {
      fontWeight: 650,
      padding: "13px 0 17px",
      color: "#5a5157",
      position: "sticky",
      top: 0,
      zIndex: 2,
      background: "white",
    },
    timeScaleLabels: {
      color: "#746c72",
      fontSize: "0.75rem",
      padding: "0 12px",
      fontWeight: 500,
      position: "sticky",
      left: 0,
      background: "white",
      zIndex: 1,
      boxShadow: "0 0 0 28px white",
      clipPath: "inset(-28px 0)",
    },
    majorGridlinesBorder: "1px solid #eee9eb",
    verticalGridlinesBorder: "1px solid #eee9eb",
    eventTiles: (event) => ({
      padding: "3px 6px",
      margin: "1px 0 1px 2px",
      minWidth: 0,
      color: event.color,
      backgroundColor: event.color + "17",
      borderLeft: `3px solid ${event.color}`,
      borderRadius: "6px",
    }),
  },
};

function getDays(courses: VTCourseStructure[]): DaySchedule[] {
  const days = [...weekdays];
  for (const day of [Day.Saturday, Day.Sunday]) {
    if (courses.some((course) => course.schedule[day]?.size)) days.push(day);
  }
  return days.map((day) => ({
    name: day,
    events: courses
      .flatMap((course, index) =>
        Array.from(course.schedule[day] ?? [], ({ start, end }) => ({
          title: course.name,
          label: courseLabel(course),
          startTime: start.time,
          endTime: end.time,
          color: courseColor(index),
          description: range(start.time, end.time),
        })),
      )
      .sort((a, b) => a.startTime - b.startTime),
  }));
}

export default function Calendar({
  courses,
  agenda,
  hasClasses,
}: {
  courses: VTCourseStructure[];
  agenda?: boolean;
  hasClasses?: boolean;
}) {
  const days = getDays(courses);
  const events = days.flatMap((day) => day.events);
  const start = Math.floor(Math.min(8, ...events.map((event) => event.startTime)));
  const end = Math.ceil(Math.max(18, ...events.map((event) => event.endTime)));
  const unscheduled = courses.filter(
    (course) => !days.some((day) => course.schedule[day.name as Day]?.size),
  );

  const empty = (
    <div className={styles.empty}>
      <CalendarDays size={28} aria-hidden="true" />
      <h3>
        {courses.length
          ? "No fixed meeting times"
          : hasClasses
            ? "Ready to generate"
            : "Your week is open"}
      </h3>
      <p>
        {courses.length
          ? "See unscheduled items below."
          : hasClasses
            ? "Generate a schedule to see your class times."
            : "Add classes, a CRN, or a break to start planning."}
      </p>
    </div>
  );

  return (
    <div className={styles.calendar}>
      {agenda ? (
        <div className={styles.agenda}>
          {!events.length && empty}
          {days
            .filter((day) => day.events.length)
            .map((day) => (
              <section key={day.name}>
                <h3>{day.name}</h3>
                {day.events.map((event, index) => (
                  <div key={index} style={{ borderColor: event.color }}>
                    <strong>{event.title}</strong>
                    <span>{event.description}</span>
                  </div>
                ))}
              </section>
            ))}
        </div>
      ) : (
        <div className={styles.week}>
          <div className={styles.scroll} role="region" aria-label="Weekly calendar" tabIndex={0}>
            <div
              className={styles.grid}
              style={{ minWidth: events.length ? 88 + days.length * 136 : undefined }}
            >
              <ScheduleView
                theme={theme}
                daySchedules={days}
                viewStartTime={start}
                viewEndTime={end}
              />
            </div>
          </div>
          {!events.length && empty}
        </div>
      )}
      {unscheduled.length > 0 && (
        <div className={styles.unscheduled}>
          <h3>No scheduled times</h3>
          <p>{unscheduled.map((course) => course.name).join(", ")}</p>
        </div>
      )}
    </div>
  );
}
