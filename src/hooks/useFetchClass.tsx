import { useEffect, useState } from "react";
import { getClass } from "../Backend/VTTimetableAPI";
import { VTCourse } from "../Backend/VTClasses";
import { Term, VTSubject } from "../Backend/Types";

export type ClassSearch = { subject: VTSubject; courseNumber: number };

export function useFetchClass({ year, semester }: Term, search?: ClassSearch) {
  const [error, setError] = useState("");
  const [courses, setCourses] = useState<VTCourse[]>([]);

  useEffect(() => {
    setError("");
    setCourses([]);
    if (!search) return;

    let cancelled = false;
    getClass(year, semester, search.subject, search.courseNumber).then(
      ({ courses }) => {
        if (cancelled) return;
        if (courses.length) setCourses(courses);
        else setError("No sections found. Check the course number and term.");
      },
      () => {
        if (!cancelled) setError("Couldn’t find this class. Check the details and try again.");
      },
    );
    return () => {
      cancelled = true;
    };
  }, [year, semester, search]);

  return { courses, error };
}
