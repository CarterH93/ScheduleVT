import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Heart, Trash2 } from "lucide-react";
import { parseFavorite } from "../../Backend/favoriteSchedule";
import { VTCourseStructure } from "../../Backend/Types";
import Calendar from "../../components/Calendar";
import ViewToggle from "../../components/ViewToggle";
import Modal from "../../components/Modal";
import ScheduleOption from "../../components/ScheduleOption";
import { useDocument } from "../../hooks/useDocument";
import { useAuthContext } from "../../hooks/useAuthContext";
import { useFirestore } from "../../hooks/useFirestore";
import styles from "./Favorites.module.css";

export default function Favorites() {
  const { user } = useAuthContext();
  const { document, error } = useDocument<{ favoriteSchedules?: string[] }>("users", user!.uid);
  const { updateDocument, response } = useFirestore("users");
  const [calendar, setCalendar] = useState<VTCourseStructure[] | null>(null);
  const [agenda, setAgenda] = useState(false);
  const favorites = document?.favoriteSchedules ?? [];

  function handleDelete(index: number) {
    if (!user || !window.confirm(`Delete Schedule ${index + 1} from your favorites?`)) return;
    updateDocument(user.uid, {
      favoriteSchedules: favorites.filter((_, i) => i !== index),
    });
  }

  return (
    <main className="page">
      {calendar && (
        <Modal title="Weekly schedule" handleClose={() => setCalendar(null)} wide>
          <ViewToggle agenda={agenda} onChange={setAgenda} />
          <Calendar courses={calendar} agenda={agenda} />
        </Modal>
      )}
      <div className="page-header">
        <h1>Favorites</h1>
      </div>
      {error && (
        <p className="error" role="alert">
          Couldn’t load your favorites. Please try again.
        </p>
      )}
      {response?.error && (
        <p className="error" role="alert">
          Couldn’t delete this schedule. Please try again.
        </p>
      )}
      {!document && !error && <p role="status">Loading schedules…</p>}
      {document && !favorites.length && (
        <section className={`panel ${styles.empty}`}>
          <Heart aria-hidden="true" />
          <h2>No favorites yet</h2>
          <p>Save a schedule with the heart in the planner to find it here.</p>
          <Link className="button primary" to="/">
            Open planner <ArrowRight aria-hidden="true" />
          </Link>
        </section>
      )}
      <div className={styles.grid}>
        {favorites.map((favorite, index) => {
          const schedule = parseFavorite(favorite);
          const actions = (
            <>
              <h2>Schedule {index + 1}</h2>
              <button
                className={styles.delete}
                disabled={response?.isPending}
                onClick={() => handleDelete(index)}
              >
                <Trash2 aria-hidden="true" />
                Delete
              </button>
            </>
          );
          return schedule ? (
            <ScheduleOption key={index} schedule={schedule} onShowCalendar={setCalendar}>
              {actions}
            </ScheduleOption>
          ) : (
            <article key={index} className={`panel ${styles.original}`}>
              <div>{actions}</div>
              <p>{favorite}</p>
            </article>
          );
        })}
      </div>
    </main>
  );
}
