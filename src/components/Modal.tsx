import { useLayoutEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import styles from "./Modal.module.css";

interface ModalProps {
  title: string;
  children: React.ReactNode;
  handleClose: () => void;
  wide?: boolean;
}

export default function Modal({ title, children, handleClose, wide }: ModalProps) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const element = dialog.current!;
    if (element.showModal) element.showModal();
    else element.setAttribute("open", "");
    element.querySelector("input")?.focus();
    return () => element.close?.();
  }, []);

  return createPortal(
    <dialog
      ref={dialog}
      aria-labelledby={id}
      className={`${styles.modal} ${wide ? styles.wide : ""}`}
      onCancel={handleClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <div className={styles.content}>
        <header>
          <h2 id={id}>{title}</h2>
          <button type="button" className="icon-button" onClick={handleClose} aria-label="Close">
            <X aria-hidden="true" />
          </button>
        </header>
        {children}
      </div>
    </dialog>,
    document.body,
  );
}
