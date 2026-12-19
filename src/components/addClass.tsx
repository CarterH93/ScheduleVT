import { useState } from "react";
import Select from "react-select";
import { semesterToString, Term, VTSubject } from "../Backend/Types";
import { VTClass } from "../Backend/VTClasses";
import { meetingSummary } from "./meetingSummary";
import { ClassSearch, useFetchClass } from "../hooks/useFetchClass";
import styles from "./addClass.module.css";

const options = Object.values(VTSubject).map((subject) => ({ value: subject, label: subject }));

export default function AddClass({
  term,
  onAdd,
}: {
  term: Term;
  onAdd: (vtClass: VTClass) => void;
}) {
  const [subject, setSubject] = useState(VTSubject.AAD);
  const [courseNumber, setCourseNumber] = useState("");
  const [search, setSearch] = useState<ClassSearch>();
  const { courses, error } = useFetchClass(term, search);
  const [excluded, setExcluded] = useState<number[]>([]);
  const selected = courses.filter((course) => !excluded.includes(course.id));
  const pending = !!search && !courses.length && !error;

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!courses.length) {
      setSearch({ subject, courseNumber: Number(courseNumber) });
      return;
    }
    const newClass = new VTClass(subject, Number(courseNumber), term.year, term.semester);
    selected.forEach((course) => newClass.addCourse(course));
    onAdd(newClass);
  }

  return (
    <form onSubmit={submit}>
      <p>
        Find a course in {semesterToString(term.semester)} {term.year} and choose which sections to
        include.
      </p>
      <div className={styles.search}>
        <div>
          <label htmlFor="subject">Subject</label>
          <Select
            inputId="subject"
            options={options}
            defaultValue={options[0]}
            menuPosition="fixed"
            isDisabled={pending || !!courses.length}
            onChange={(option) => {
              if (option) setSubject(option.value);
            }}
            theme={(theme) => ({
              ...theme,
              borderRadius: 9,
              spacing: { ...theme.spacing, controlHeight: 46 },
              colors: {
                ...theme.colors,
                primary: "#861f41",
                primary25: "#faeff2",
                neutral20: "#d8d3d4",
              },
            })}
          />
        </div>
        <div>
          <label htmlFor="number">Course Number</label>
          <input
            id="number"
            type="text"
            inputMode="numeric"
            pattern="[0-9]+"
            placeholder="e.g. 1114"
            required
            value={courseNumber}
            disabled={pending || !!courses.length}
            onChange={(event) => setCourseNumber(event.target.value)}
          />
        </div>
      </div>
      {courses.length > 0 && (
        <>
          <div className={styles.actions}>
            <button
              type="button"
              className="link-button"
              onClick={() => {
                setSearch(undefined);
                setExcluded([]);
              }}
            >
              Edit search
            </button>
            <button
              type="button"
              className="link-button"
              onClick={() =>
                setExcluded(selected.length === courses.length ? courses.map((c) => c.id) : [])
              }
            >
              {selected.length === courses.length ? "Unselect all" : "Select all"}
            </button>
          </div>
          <div className={styles.results}>
            {courses.map((course) => (
              <label key={course.id}>
                <input
                  type="checkbox"
                  checked={!excluded.includes(course.id)}
                  onChange={(event) =>
                    setExcluded(
                      event.target.checked
                        ? excluded.filter((id) => id !== course.id)
                        : [...excluded, course.id],
                    )
                  }
                />
                <span>
                  {course.name}
                  <small>
                    CRN: {course.id} · {course.type}
                  </small>
                  <small>{meetingSummary(course)}</small>
                </span>
              </label>
            ))}
          </div>
        </>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button className="primary" disabled={pending || (!!courses.length && !selected.length)}>
        {pending ? "Finding sections…" : courses.length ? "Add Selections" : "Find Class"}
      </button>
    </form>
  );
}
