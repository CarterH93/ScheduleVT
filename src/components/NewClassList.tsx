import { X } from "lucide-react";
import { VTClass } from "../Backend/VTClasses";
import RemoveButton from "./RemoveButton";
import styles from "./NewClassList.module.css";

export default function NewClassList({
  classList,
  onRemove,
  onRemoveSection,
}: {
  classList: VTClass[];
  onRemove: (index: number) => void;
  onRemoveSection: (index: number, crn: number) => void;
}) {
  return (
    <ul className={styles.classes}>
      {classList.map((vtClass, index) => (
        <li key={index}>
          <div className={styles.heading}>
            <h3>
              {vtClass.subject} {vtClass.courseNumber}
            </h3>
            <RemoveButton
              item={`${vtClass.subject} ${vtClass.courseNumber}`}
              onRemove={() => onRemove(index)}
            />
          </div>
          <p>{vtClass.courses[0]?.name}</p>
          <div className={styles.sections}>
            {vtClass.courses.map((course) => (
              <span key={course.id}>
                CRN: {course.id}
                <button
                  type="button"
                  aria-label={`Remove CRN ${course.id} from ${vtClass.subject} ${vtClass.courseNumber}`}
                  title={
                    vtClass.courses.length === 1
                      ? "Remove the last section and class"
                      : `Remove CRN ${course.id}`
                  }
                  onClick={() => onRemoveSection(index, course.id)}
                >
                  <X aria-hidden="true" />
                </button>
              </span>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}
