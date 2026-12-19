import { useState } from "react";
import { ClassTime, Day, HourMinute, ScheduleType, VTCourseStructure } from "../Backend/Types";
import { VTBreak } from "../Backend/VTClasses";
import styles from "./AddBreak.module.css";

const weekdays = [Day.Monday, Day.Tuesday, Day.Wednesday, Day.Thursday, Day.Friday];

function parseTime(value: string) {
  const [hours, minutes] = value.split(":").map(Number);
  return new HourMinute(hours, minutes, "");
}

export default function AddBreak({ onAdd }: { onAdd: (course: VTCourseStructure) => void }) {
  const [error, setError] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name")).trim();
    if (!name) return setError("Give this break a name.");
    const schedule = Object.fromEntries(
      Object.values(Day).map((day) => [day, new Set<ClassTime>()]),
    ) as ScheduleType;

    for (const day of weekdays) {
      const start = String(data.get(`${day}-start`));
      const end = String(data.get(`${day}-end`));
      if (!start && !end) continue;
      if (!start || !end) return setError(`Enter both times for ${day}.`);
      if (start >= end) return setError(`The end time on ${day} must be after the start time.`);
      schedule[day].add({ start: parseTime(start), end: parseTime(end) });
    }

    if (!weekdays.some((day) => schedule[day].size)) {
      return setError("Enter a start and end time for at least one day.");
    }
    onAdd(new VTBreak(name, schedule));
  }

  return (
    <form onSubmit={handleSubmit}>
      <p>Block off time for lunch, work, or a study session. Leave unused days blank.</p>
      <label>
        <span>Break name</span>
        <input name="name" required type="text" placeholder="e.g. Lunch" />
      </label>
      <div className={styles.grid}>
        <span>Day</span>
        <span>Start</span>
        <span>End</span>
        {weekdays.map((day) => (
          <div key={day} className={styles.row}>
            <strong>{day.slice(0, 3)}</strong>
            <input aria-label={`${day} start`} type="time" name={`${day}-start`} />
            <input aria-label={`${day} end`} type="time" name={`${day}-end`} />
          </div>
        ))}
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button className="primary">Add break</button>
    </form>
  );
}
