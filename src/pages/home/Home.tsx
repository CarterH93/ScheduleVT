import { useCallback, useEffect, useRef, useState } from "react";
import { useOutlet } from "react-router-dom";
import {
  BookOpen,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Coffee,
  Hash,
  Plus,
  WandSparkles,
} from "lucide-react";
import { VTBreak, VTClass } from "../../Backend/VTClasses";
import { meetingSummary } from "../../components/meetingSummary";
import { Semester, semesterToString, VTCourseStructure } from "../../Backend/Types";
import Calendar from "../../components/Calendar";
import ViewToggle from "../../components/ViewToggle";
import NewClassList from "../../components/NewClassList";
import RemoveButton from "../../components/RemoveButton";
import ScheduleOption from "../../components/ScheduleOption";
import Modal from "../../components/Modal";
import AddNewCRN from "../../components/AddNewCRN";
import AddBreak from "../../components/AddBreak";
import AddClass from "../../components/addClass";
import { useGenerateSchedule } from "../../hooks/useGenerateSchedules";
import styles from "./Home.module.css";

const years = [2024, 2025, 2026, 2027, 2028, 2029, 2030];
const semesters = [Semester.Winter, Semester.Spring, Semester.Summer, Semester.Fall];
const terms = years.flatMap((year) =>
  semesters.map((semester) => ({
    year,
    semester,
    label: `${semesterToString(semester)} ${year}`,
  })),
);
const defaultTerm =
  terms.find((term) => term.year === 2027 && term.semester === Semester.Spring) ?? terms[0];

function useTermList<T>(term: string) {
  const [lists, setLists] = useState<Record<string, T[]>>(() =>
    Object.fromEntries(terms.map(({ label }) => [label, []])),
  );
  const append = useCallback(
    (item: T) => {
      setLists((previous) => ({
        ...previous,
        [term]: [...previous[term], item],
      }));
    },
    [term],
  );

  function edit(index: number, replacement?: T) {
    setLists((previous) => ({
      ...previous,
      [term]:
        replacement === undefined
          ? previous[term].filter((_, i) => i !== index)
          : previous[term].map((item, i) => (i === index ? replacement : item)),
    }));
  }

  return [lists[term], append, edit] as const;
}

type Dialog = "Add class" | "Add CRN" | "Add break";

export default function Home() {
  const outlet = useOutlet();
  const preview = useRef<HTMLElement>(null);
  const [term, setTerm] = useState(defaultTerm);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [agenda, setAgenda] = useState(() => window.innerWidth < 760);
  const [index, setIndex] = useState(0);
  const [classes, appendClass, editClass] = useTermList<VTClass>(term.label);
  const [fixed, appendFixed, removeFixed] = useTermList<VTCourseStructure>(term.label);
  const { generateSchedules, generatedSchedules, error } = useGenerateSchedule(classes, fixed);
  const count = generatedSchedules?.length ?? 0;
  const active = generatedSchedules?.[index];
  useEffect(() => {
    if (generatedSchedules?.length && window.innerWidth <= 950) {
      preview.current?.scrollIntoView?.({ block: "start" });
    }
  }, [generatedSchedules]);

  const addFixed = useCallback(
    (course: VTCourseStructure) => {
      appendFixed(course);
      setDialog(null);
    },
    [appendFixed],
  );

  function removeSection(index: number, crn: number) {
    const current = classes[index];
    const remaining = current.courses.filter((course) => course.id !== crn);
    if (!remaining.length) return editClass(index);

    const updated = new VTClass(current.subject, current.courseNumber, term.year, term.semester);
    remaining.forEach((course) => updated.addCourse(course));
    editClass(index, updated);
  }

  // Preserve the planner draft while the student compares saved schedules.
  if (outlet) return outlet;

  return (
    <main className="page">
      {dialog && (
        <Modal title={dialog} handleClose={() => setDialog(null)}>
          {dialog === "Add CRN" && <AddNewCRN term={term} onAdd={addFixed} />}
          {dialog === "Add break" && <AddBreak onAdd={addFixed} />}
          {dialog === "Add class" && (
            <AddClass
              term={term}
              onAdd={(item) => {
                appendClass(item);
                setDialog(null);
              }}
            />
          )}
        </Modal>
      )}
      <div className="page-header">
        <h1>Schedule planner</h1>
        <label className={styles.term}>
          <CalendarDays aria-hidden="true" />
          <select
            aria-label="Term"
            value={term.label}
            disabled={!!dialog}
            onChange={(event) => {
              setTerm(terms[event.target.selectedIndex]);
              setIndex(0);
            }}
          >
            {terms.map(({ label }) => (
              <option key={label}>{label}</option>
            ))}
          </select>
          <ChevronDown aria-hidden="true" />
        </label>
      </div>
      <div className={styles.workspace}>
        <div className={`panel ${styles.sidebar}`}>
          <section>
            <h2>
              <BookOpen aria-hidden="true" />
              Classes to add<span>{classes.length}</span>
            </h2>
            {!classes.length && (
              <p>Choose the classes and sections you’d like to fit into your week.</p>
            )}
            <NewClassList
              classList={classes}
              onRemove={editClass}
              onRemoveSection={removeSection}
            />
            <button onClick={() => setDialog("Add class")}>
              <Plus aria-hidden="true" />
              Add Class
            </button>
          </section>
          <section>
            <h2>
              <Clock3 aria-hidden="true" />
              Current schedule<span>{fixed.length}</span>
            </h2>
            {!fixed.length && <p>Add specific sections by CRN or block off time for breaks.</p>}
            <ul className={styles.fixed}>
              {fixed.map((item, i) => (
                <li key={i}>
                  <div className={styles.fixedHeading}>
                    <h3>
                      {item.name}
                      {!(item instanceof VTBreak) && ` · ${item.id}`}
                    </h3>
                    <RemoveButton
                      item={item instanceof VTBreak ? item.name : `${item.name} (CRN ${item.id})`}
                      onRemove={() => removeFixed(i)}
                    />
                  </div>
                  <p>{meetingSummary(item)}</p>
                </li>
              ))}
            </ul>
            <div className={styles.buttons}>
              <button onClick={() => setDialog("Add CRN")}>
                <Hash aria-hidden="true" />
                Add CRN
              </button>
              <button onClick={() => setDialog("Add break")}>
                <Coffee aria-hidden="true" />
                Add Break
              </button>
            </div>
          </section>
          <div className={styles.generate}>
            <button
              className="primary"
              onClick={() => {
                setIndex(0);
                generateSchedules();
              }}
            >
              <WandSparkles aria-hidden="true" />
              Generate Schedule
            </button>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            {generatedSchedules?.length === 0 && (
              <p className="error" role="alert">
                No possible schedules found. Try other sections or adjust your breaks.
              </p>
            )}
          </div>
        </div>
        <section ref={preview} className={`panel ${styles.preview}`}>
          <header>
            <h2>Weekly schedule</h2>
            <ViewToggle agenda={agenda} onChange={setAgenda} />
          </header>
          {active ? (
            <ScheduleOption schedule={active} agenda={agenda}>
              <div className={styles.pager}>
                {count > 1 && (
                  <button
                    className="icon-button"
                    aria-label="Previous schedule"
                    onClick={() => setIndex((index + count - 1) % count)}
                  >
                    <ChevronLeft aria-hidden="true" />
                  </button>
                )}
                <strong aria-live="polite">
                  Schedule {index + 1} of {count}
                </strong>
                {count > 1 && (
                  <button
                    className="icon-button"
                    aria-label="Next schedule"
                    onClick={() => setIndex((index + 1) % count)}
                  >
                    <ChevronRight aria-hidden="true" />
                  </button>
                )}
              </div>
            </ScheduleOption>
          ) : (
            <Calendar courses={fixed} agenda={agenda} hasClasses={!!classes.length} />
          )}
          {count >= 50 && (
            <p className={styles.limit}>
              Showing the first 50 options. Choose fewer sections to narrow the results.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
