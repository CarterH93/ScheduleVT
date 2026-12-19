import { ReactNode } from "react";
import { formatFavorite } from "../Backend/favoriteSchedule";
import { VTCourseStructure } from "../Backend/Types";
import { stringSchedule } from "../Backend/VTClasses";
import styles from "./ScheduleOption.module.css";
import { useFirestore } from "../hooks/useFirestore";
import { useAuthContext } from "../hooks/useAuthContext";
import { useDocument } from "../hooks/useDocument";

function FavoriteButton({ schedule }: { schedule: VTCourseStructure[] }) {
  const { updateDocument } = useFirestore("users");
  const { user } = useAuthContext();
  const { document } = useDocument("users", String(user?.uid));

  function saveFavorite() {
    if (!document || !user) return;
    updateDocument(user.uid, {
      favoriteSchedules: [
        ...(document.favoriteSchedules ?? []),
        formatFavorite(schedule),
      ],
    });
    alert("Schedule Added to Favorites");
  }

  return <button onClick={saveFavorite}>Favorite ❤️</button>;
}

export default function ScheduleOption({
  schedule,
  onShowCalendar,
  children,
}: {
  schedule: VTCourseStructure[];
  onShowCalendar: (schedule: VTCourseStructure[]) => void;
  children?: ReactNode;
}) {
  return (
    <div className={styles.scheduleContainer}>
      <div className={styles.actions}>
        {children ?? <FavoriteButton schedule={schedule} />}
      </div>
      {schedule.map((course, index) => (
        <div key={index} className={styles.courseItem}>
          <p className={styles.courseName}>{course.name}</p>
          <p className={styles.courseId}>CRN: {course.id}</p>
          <p className={styles.courseId}>Schedule: {stringSchedule(course)}</p>
        </div>
      ))}
      <button onClick={() => onShowCalendar(schedule)}>
        Show Calendar View
      </button>
    </div>
  );
}
