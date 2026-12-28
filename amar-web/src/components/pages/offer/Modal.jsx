import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";

export default function Modal({
  children,
  label,
  onClose,
  drawer = false,
  id,
}) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  function dismiss(event) {
    const dialog = event.currentTarget.closest("dialog");
    if (
      !drawer ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return onClose();
    if (dialog.dataset.closing) return;
    dialog.dataset.closing = "true";
    dialog
      .animate(
        [
          { transform: getComputedStyle(dialog).transform },
          { transform: "translateX(100%)" },
        ],
        { duration: 180, fill: "forwards", easing: "ease-in" },
      )
      .finished.then(onClose, onClose);
  }
  return createPortal(
    <dialog
      ref={ref}
      id={id}
      className={
        drawer
          ? "proposal-modal proposal-drawer"
          : "proposal-modal m-auto max-h-[96dvh] w-[94vw] max-w-4xl rounded-2xl"
      }
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        dismiss(e);
      }}
      onClick={(e) => {
        if (e.target === ref.current) dismiss(e);
      }}
    >
      {children(dismiss)}
    </dialog>,
    document.body,
  );
}
