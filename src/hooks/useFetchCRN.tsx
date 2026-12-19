import { useState, useEffect } from "react";
import { getCRN } from "../Backend/VTTimetableAPI";
import { Term, VTCourseStructure } from "../Backend/Types";

export const useFetchCRN = (
  { year, semester }: Term,
  crn: number,
  onAdd: (course: VTCourseStructure) => void
) => {
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (crn === 0) return;

    let cancelled = false;
    setDone(false);
    setError(null);

    async function fetchData() {
      try {
        const course = await getCRN(year, semester, crn);
        if (cancelled) return;
        onAdd(course);
        setDone(true);
      } catch {
        if (!cancelled) setError("Invalid CRN");
      }
    }

    fetchData();
    return () => {
      cancelled = true;
    };
  }, [year, semester, crn, onAdd]);

  return { done, error };
};
