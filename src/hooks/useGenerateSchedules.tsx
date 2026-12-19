import { useState } from "react";
import { HokieScheduler } from "../Backend/HokieScheduler";
import { CurrentSchedule, VTClass } from "../Backend/VTClasses";
import { VTCourseStructure } from "../Backend/Types";

type GenerationResult = {
  classList: VTClass[];
  currentSchedule: VTCourseStructure[];
  schedules?: VTCourseStructure[][];
  error?: string;
};

export const useGenerateSchedule = (
  classList: VTClass[],
  currentSchedule: VTCourseStructure[]
) => {
  const [result, setResult] = useState<GenerationResult>();

  function generateSchedules() {
    const inputs = { classList, currentSchedule };
    if (!classList.length && !currentSchedule.length) {
      setResult({ ...inputs, error: "Add a class, CRN, or break first." });
      return;
    }

    try {
      const scheduler = new HokieScheduler();
      const existing = new CurrentSchedule();
      existing.setCourses(currentSchedule);
      scheduler.addCurrentSchedule(existing);

      for (const vtClass of classList) {
        scheduler.addClass(vtClass);
      }

      setResult({ ...inputs, schedules: scheduler.createSchedules() });
    } catch {
      setResult({
        ...inputs,
        error: "Error generating schedules. Please fix chosen options above.",
      });
    }
  }

  // Edits replace the input arrays, invalidating the previous result.
  const currentResult =
    result?.classList === classList && result.currentSchedule === currentSchedule
      ? result
      : undefined;

  return {
    generateSchedules,
    generatedSchedules: currentResult?.schedules,
    error: currentResult?.error,
  };
};
