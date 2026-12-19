import { Term, VTSubject } from "../Backend/Types";
import { VTClass, VTCourse } from "../Backend/VTClasses";
import { useFetchClass } from "../hooks/useFetchClass";
import styles from "./addClass.module.css";
import Select from "react-select";

import React, { useState } from "react";
import Checkbox from "./Checkbox";

const subjectOptions = Object.values(VTSubject).map((subject) => ({
  value: subject,
  label: subject,
}));

export default function AddClass({
  setShowAddClassModal,
  term,
  onAdd,
}: {
  setShowAddClassModal: React.Dispatch<React.SetStateAction<boolean>>;
  term: Term;
  onAdd: (vtClass: VTClass) => void;
}) {
  const [subject, setSubject] = useState<VTSubject | null>(null);
  const [finalSubject, setFinalSubject] = useState<VTSubject>(VTSubject.AAD);
  const [courseNumber, setCourseNumber] = useState<string>("");
  const [finalCourseNumber, setFinalCourseNumber] = useState<number>(0);
  const [tempCourseList, setTempCourseList] = useState<VTCourse[]>([]);
  const { done, error } = useFetchClass(
    term,
    finalSubject,
    finalCourseNumber,
    setTempCourseList
  );

  function handleAddClassClick() {
    setFinalCourseNumber(parseInt(courseNumber));
    setFinalSubject(subject ?? VTSubject.AAD);
  }

  function handleAddSelectionClick() {
    const selectedCourses = tempCourseList.filter((course) => course.selected);

    const newClass = new VTClass(
      finalSubject,
      finalCourseNumber,
      term.year,
      term.semester
    );
    for (const course of selectedCourses) {
      newClass.addCourse(course);
    }

    onAdd(newClass);
    setShowAddClassModal(false);
  }


  function updateCheckStatus(index: number) {
    setTempCourseList(
      tempCourseList.map((vtCourse, currentIndex) => {
        if (currentIndex === index) {
          vtCourse.selected = !vtCourse.selected;
          return vtCourse;
        } else {
          return vtCourse;
        }
      })
    );
  }

  const selectAll = () => {
    setTempCourseList(
      tempCourseList.map((vtCourse) => {
        vtCourse.selected = true;
        return vtCourse;
      })
    );
  };
  const unSelectAll = () => {
    setTempCourseList(
      tempCourseList.map((vtCourse) => {
        vtCourse.selected = false;
        return vtCourse;
      })
    );
  };

  return (
    <div>
      <h2>Add New Class</h2>
      <label className={styles.limitWidth}>
        <span>Course Number</span>
        <input
          type="number"
          required
          onChange={(e) => setCourseNumber(e.target.value)}
          value={courseNumber}
        />
      </label>
      <label className={styles.limitWidth}>
        <span>Subject</span>
        <Select
          options={subjectOptions}
          onChange={(option) => setSubject(option?.value ?? null)}
        />
      </label>

      {tempCourseList.length > 0 && (
        <>
          <p>
            <button className={styles.btn} onClick={selectAll}>Select All</button>
            <button className={styles.btn} onClick={unSelectAll}>Unselect All</button>
          </p>

          {tempCourseList.map((vtCourse, index) => (
            <div key={vtCourse.id}>
              <Checkbox
                vtCourse={vtCourse}
                checkHandler={() => updateCheckStatus(index)}
                index={index}
              />
            </div>
          ))}
        </>
      )}

      {!done && (
        <button className={styles.btn} onClick={handleAddClassClick}>
          {" "}
          Find Class
        </button>
      )}
      {done && (
        <button className={styles.btn} onClick={handleAddSelectionClick}>
          {" "}
          Add Selections
        </button>
      )}

      {error && <div className="error">{error}</div>}
    </div>
  );
}
