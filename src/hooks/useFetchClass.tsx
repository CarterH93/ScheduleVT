import { useState, useEffect, Dispatch, SetStateAction } from "react";
import { getClass } from "../Backend/VTTimetableAPI";
import { VTCourse } from "../Backend/VTClasses";
import { Term, VTSubject } from "../Backend/Types";

export const useFetchClass = (
  { year, semester }: Term,
  subject: VTSubject,
  courseNumber: number,
  setCourseList: Dispatch<SetStateAction<VTCourse[]>>
) => {
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (courseNumber === 0) return;

    let cancelled = false;
    setDone(false);
    setError(null);

    async function fetchData() {
      try {
        const { courses } = await getClass(year, semester, subject, courseNumber);
        if (cancelled) return;
        if (courses.length === 0) {
          throw new Error("Class not found");
        }
        setCourseList(courses);
        setDone(true);
      } catch {
        if (!cancelled) setError("Class Not Found");
      }
    }

    fetchData();
    return () => {
      cancelled = true;
    };
  }, [year, semester, subject, courseNumber, setCourseList]);

  return { done, error };
};
