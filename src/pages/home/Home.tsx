import React, { useCallback, useState } from "react";
import { VTClass } from "../../Backend/VTClasses";
import {
  Semester,
  semesterToString,
  VTCourseStructure,
} from "../../Backend/Types";
import Calendar from "../../components/Calendar";
import NewClassList from "../../components/NewClassList";
import ScheduleOption from "../../components/ScheduleOption";
import styles from "./Home.module.css";
import Modal from "../../components/Modal";
import AddNewCRN from "../../components/AddNewCRN";
import AddBreak from "../../components/AddBreak";
import AddClass from "../../components/addClass";
import { useGenerateSchedule } from "../../hooks/useGenerateSchedules";

const years = [2024, 2025, 2026, 2027, 2028, 2029, 2030];
const semesters = [
  Semester.Winter,
  Semester.Spring,
  Semester.Summer,
  Semester.Fall,
];
const terms = years.flatMap((year) =>
  semesters.map((semester) => ({
    year,
    semester,
    label: `${semesterToString(semester)} ${year}`,
  })),
);
const defaultTerm =
  terms.find(
    (term) => term.year === 2027 && term.semester === Semester.Spring,
  ) ?? terms[0];

// Keep each term's inputs until the user leaves or refreshes the page.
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

  return [lists[term], append] as const;
}

export default function Home() {
  const [term, setTerm] = useState(defaultTerm);
  const [showAddCRNModal, setShowAddCRNModal] = useState(false);

  const [showAddBreakModal, setShowAddBreakModal] = useState(false);
  const [showAddClassModal, setShowAddClassModal] = useState(false);

  const [classList, addClass] = useTermList<VTClass>(term.label);
  const [currentSchedule, addCourse] = useTermList<VTCourseStructure>(
    term.label,
  );

  const { generateSchedules, generatedSchedules, error } = useGenerateSchedule(
    classList,
    currentSchedule,
  );

  const [showCalendarView, setShowCalendarView] = useState(false);
  const [calendarViewToShow, setCalendarViewToShow] = useState<
    VTCourseStructure[]
  >([]);

  function addCRNClose() {
    setShowAddCRNModal(false);
  }

  function addBreakClose() {
    setShowAddBreakModal(false);
  }

  function addClassClose() {
    setShowAddClassModal(false);
  }

  function calendarViewClose() {
    setShowCalendarView(false);
  }

  return (
    <div className={styles.page}>
      {showAddCRNModal && (
        <Modal handleClose={addCRNClose}>
          <AddNewCRN
            term={term}
            onAdd={addCourse}
            setShowAddCRNModal={setShowAddCRNModal}
          />
        </Modal>
      )}
      {showAddBreakModal && (
        <Modal handleClose={addBreakClose}>
          <AddBreak
            onAdd={addCourse}
            setShowAddCRNModal={setShowAddBreakModal}
          />
        </Modal>
      )}
      {showAddClassModal && (
        <Modal handleClose={addClassClose}>
          <AddClass
            term={term}
            onAdd={addClass}
            setShowAddClassModal={setShowAddClassModal}
          />
        </Modal>
      )}
      {showCalendarView && (
        <Modal handleClose={calendarViewClose}>
          <Calendar courses={calendarViewToShow} />
        </Modal>
      )}
      <h1>Create New Schedule</h1>
      <label className={styles.term}>
        Term
        <select
          value={term.label}
          onChange={(event) => setTerm(terms[event.target.selectedIndex])}
          disabled={
            showAddCRNModal ||
            showAddBreakModal ||
            showAddClassModal ||
            showCalendarView
          }
        >
          {terms.map(({ label }) => (
            <option key={label} value={label}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <p>Refresh the page to reset data</p>
      <div className={styles.home}>
        <div className={styles.sidebyside}>
          <h2>Current Schedule</h2>
          <button
            onClick={() => {
              setShowAddCRNModal(true);
            }}
          >
            Add CRN
          </button>
          <button
            onClick={() => {
              setShowAddBreakModal(true);
            }}
          >
            Add Break
          </button>
        </div>
        <Calendar courses={currentSchedule} />
      </div>

      <div className={styles.home}>
        <div className={styles.sidebyside}>
          <h2>Classes to Add</h2>
          <button
            onClick={() => {
              setShowAddClassModal(true);
            }}
          >
            Add Class
          </button>
        </div>
        <NewClassList classList={classList} />
      </div>

      <div className={styles.home}>
        <div className={styles.sidebyside}>
          <h2>Generated Schedules</h2>
          <button onClick={generateSchedules}>Generate Schedule</button>
        </div>
      </div>
      <div>
        {generatedSchedules && generatedSchedules.length > 0 && (
          <div className={styles.home}>
            {generatedSchedules.length >= 50 && (
              <p>
                Showing only 50 combinations. Try changing your settings to
                refine your choices
              </p>
            )}

            <div className={styles.sidebyside}>
              {generatedSchedules.map((schedule, index) => (
                <ScheduleOption
                  key={index}
                  schedule={schedule}
                  setCalendarViewToShow={setCalendarViewToShow}
                  setShowCalendarView={setShowCalendarView}
                />
              ))}
            </div>
          </div>
        )}
        {generatedSchedules?.length === 0 && (
          <p>No possible schedules found. Try changing your settings</p>
        )}
        {error && <div className="error">{error}</div>}
      </div>
    </div>
  );
}
