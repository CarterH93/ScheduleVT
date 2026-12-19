import { useState } from "react";
import { parseFavorite } from "../../Backend/favoriteSchedule";
import { VTCourseStructure } from "../../Backend/Types";
import Calendar from "../../components/Calendar";
import Modal from "../../components/Modal";
import ScheduleOption from "../../components/ScheduleOption";
import { useDocument } from "../../hooks/useDocument";
import { useAuthContext } from "../../hooks/useAuthContext";
import { useFirestore } from "../../hooks/useFirestore";
import styles from "./Favorites.module.css";

export default function Favorites() {
  const { user } = useAuthContext();
  const { document, error } = useDocument<{ favoriteSchedules?: string[] }>(
    "users",
    user!.uid,
  );
  const { updateDocument } = useFirestore("users");
  const [calendar, setCalendar] = useState<VTCourseStructure[] | null>(null);
  const favorites = document?.favoriteSchedules ?? [];

  function handleDelete(index: number) {
    if (
      !user ||
      !window.confirm("Are you sure you want to delete this favorite schedule?")
    ) {
      return;
    }
    updateDocument(user.uid, {
      favoriteSchedules: favorites.filter((_, i) => i !== index),
    });
  }

  return (
    <div className={styles.page}>
      {calendar && (
        <Modal handleClose={() => setCalendar(null)}>
          <Calendar courses={calendar} />
        </Modal>
      )}
      {error && <p className="error">{error}</p>}
      {document && !favorites.length && <p>No Favorite Schedules Found.</p>}
      {favorites.map((favorite, index) => {
        const schedule = parseFavorite(favorite);
        const actions = (
          <>
            <h2 className={styles.title}>Schedule {index + 1}</h2>
            <button
              className={styles.delete}
              onClick={() => handleDelete(index)}
            >
              Delete
            </button>
          </>
        );
        if (!schedule) {
          return (
            <div key={index} className={styles.original}>
              {actions}
              <p>{favorite}</p>
            </div>
          );
        }
        return (
          <ScheduleOption
            key={index}
            schedule={schedule}
            onShowCalendar={setCalendar}
          >
            {actions}
          </ScheduleOption>
        );
      })}
    </div>
  );
}
