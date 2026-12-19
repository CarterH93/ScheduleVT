import { useEffect, useState } from "react";
import { getCRN } from "../Backend/VTTimetableAPI";
import { Term, VTCourseStructure } from "../Backend/Types";

export function useFetchCRN(
  { year, semester }: Term,
  search: { crn: number } | undefined,
  onAdd: (course: VTCourseStructure) => void,
) {
  const [error, setError] = useState("");

  useEffect(() => {
    if (!search) return;
    let cancelled = false;
    setError("");
    getCRN(year, semester, search.crn).then(
      (course) => {
        if (!cancelled) onAdd(course);
      },
      () => {
        if (!cancelled)
          setError("Couldn’t find this CRN. Check the number and term, then try again.");
      },
    );
    return () => {
      cancelled = true;
    };
  }, [year, semester, search, onAdd]);

  return { error };
}
