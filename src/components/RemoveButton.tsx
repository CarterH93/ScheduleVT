import { Trash2 } from "lucide-react";
import styles from "./RemoveButton.module.css";

export default function RemoveButton({ item, onRemove }: { item: string; onRemove: () => void }) {
  return (
    <button
      type="button"
      className={styles.remove}
      aria-label={`Remove ${item}`}
      title={`Remove ${item}`}
      onClick={onRemove}
    >
      <Trash2 aria-hidden="true" />
      Remove
    </button>
  );
}
