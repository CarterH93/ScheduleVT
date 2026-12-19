import { ReactNode } from "react";
import { CalendarDays, Heart } from "lucide-react";
import { formatFavorite } from "../Backend/favoriteSchedule";
import { VTCourseStructure } from "../Backend/Types";
import { VTBreak } from "../Backend/VTClasses";
import { courseLabel, meetingSummary } from "./meetingSummary";
import { useFirestore } from "../hooks/useFirestore";
import { useAuthContext } from "../hooks/useAuthContext";
import { useDocument } from "../hooks/useDocument";
import Calendar, { courseColor } from "./Calendar";
import styles from "./ScheduleOption.module.css";

function FavoriteButton({ schedule }: { schedule: VTCourseStructure[] }) {
  const { updateDocument, response } = useFirestore("users");
  const { user } = useAuthContext();
  const { document, error } = useDocument<{ favoriteSchedules?: string[] }>("users", user!.uid);
  const favorite = formatFavorite(schedule);
  const favorites = document?.favoriteSchedules ?? [];
  const saved = favorites.includes(favorite);

  function saveFavorite() {
    if (!document || !user || saved) return;
    updateDocument(user.uid, { favoriteSchedules: [...favorites, favorite] });
  }

  return (
    <>
      <button
        className={styles.save}
        disabled={saved || !document || response.isPending}
        onClick={saveFavorite}
      >
        <Heart fill={saved ? "currentColor" : "none"} aria-hidden="true" />
        {response.isPending ? "Saving…" : saved ? "Saved" : "Favorite"}
      </button>
      {(error || response.error) && (
        <p className="error" role="alert">
          Favorites unavailable. Please try again.
        </p>
      )}
    </>
  );
}

export default function ScheduleOption({
  schedule,
  onShowCalendar,
  agenda,
  children,
}: {
  schedule: VTCourseStructure[];
  onShowCalendar?: (schedule: VTCourseStructure[]) => void;
  agenda?: boolean;
  children: ReactNode;
}) {
  if (!onShowCalendar) {
    const hasSections = schedule.some((course) => !(course instanceof VTBreak));
    return (
      <>
        <div className={styles.toolbar}>
          {children}
          <FavoriteButton schedule={schedule} />
        </div>
        {hasSections && (
          <ul className={styles.legend} aria-label="Selected sections">
            {schedule.map(
              (course, index) =>
                !(course instanceof VTBreak) && (
                  <li key={index} style={{ borderColor: courseColor(index) }}>
                    <strong>{courseLabel(course)}</strong> CRN {course.id}
                  </li>
                ),
            )}
          </ul>
        )}
        <Calendar courses={schedule} agenda={agenda} />
      </>
    );
  }

  return (
    <article className={`panel ${styles.card}`}>
      <div className={styles.actions}>{children}</div>
      <ul>
        {schedule.map((course, index) => (
          <li key={index} className={styles.course} style={{ borderColor: courseColor(index) }}>
            <h3>{course.name}</h3>
            <p>{course.id > 99999 ? "Break" : `CRN: ${course.id}`}</p>
            <p>Schedule: {meetingSummary(course)}</p>
          </li>
        ))}
      </ul>
      <button onClick={() => onShowCalendar(schedule)}>
        <CalendarDays aria-hidden="true" />
        Show Calendar View
      </button>
    </article>
  );
}
