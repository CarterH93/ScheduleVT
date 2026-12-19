import { useState } from "react";
import { semesterToString, Term, VTCourseStructure } from "../Backend/Types";
import { useFetchCRN } from "../hooks/useFetchCRN";

export default function AddNewCRN({
  term,
  onAdd,
}: {
  term: Term;
  onAdd: (course: VTCourseStructure) => void;
}) {
  const [search, setSearch] = useState<{ crn: number }>();
  const { error } = useFetchCRN(term, search, onAdd);
  const pending = !!search && !error;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setSearch({ crn: Number(new FormData(event.currentTarget).get("crn")) });
      }}
    >
      <p>
        Enter the course request number for a specific section in {semesterToString(term.semester)}{" "}
        {term.year}.
      </p>
      <label>
        <span>CRN:</span>
        <input
          type="text"
          name="crn"
          inputMode="numeric"
          pattern="[0-9]+"
          required
          placeholder="e.g. 12345"
          readOnly={pending}
        />
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button className="primary" disabled={pending}>
        {pending ? "Looking up CRN…" : "Add New CRN"}
      </button>
    </form>
  );
}
