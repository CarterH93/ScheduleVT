import { CalendarRange, List } from "lucide-react";
import styles from "./ViewToggle.module.css";

export default function ViewToggle({
  agenda,
  onChange,
}: {
  agenda: boolean;
  onChange: (agenda: boolean) => void;
}) {
  return (
    <div className={styles.toggle} role="group" aria-label="Schedule view">
      <button aria-pressed={!agenda} onClick={() => onChange(false)}>
        <CalendarRange aria-hidden="true" />
        Week
      </button>
      <button aria-pressed={agenda} onClick={() => onChange(true)}>
        <List aria-hidden="true" />
        List
      </button>
    </div>
  );
}
