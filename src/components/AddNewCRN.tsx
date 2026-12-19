import { useEffect, useState } from "react";
import { Term, VTCourseStructure } from "../Backend/Types";
import styles from "./AddNewCRN.module.css";

import { useFetchCRN } from "../hooks/useFetchCRN";

export default function AddNewCRN({
  setShowAddCRNModal,
  term,
  onAdd,
}: {
  setShowAddCRNModal: React.Dispatch<React.SetStateAction<boolean>>;
  term: Term;
  onAdd: (course: VTCourseStructure) => void;
}) {
  const [crn, setCRN] = useState<string>("");
  const [finalCRN, setFinalCRN] = useState<number>(0);
  const { done, error } = useFetchCRN(term, finalCRN, onAdd);

  function handleAddCRNClick(e: React.FormEvent<HTMLFormElement>) {
    setFinalCRN(parseInt(crn));
    e.preventDefault();
  }
  useEffect(() => {
    if (done) {
      setShowAddCRNModal(false);
    }
  }, [done, setShowAddCRNModal]);

  return (
    <>
      <form onSubmit={handleAddCRNClick}>
        <h2>Add New CRN</h2>
        <label className={styles.CRN}>
          <span>CRN:</span>
          <input
            type="number"
            required
            onChange={(e) => setCRN(e.target.value)}
            value={crn}
          />
        </label>
        <button className="btn"> Add New CRN</button>
      </form>
      {error && <div className="error">{error}</div>}
    </>
  );
}
