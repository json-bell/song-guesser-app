import { ReactNode, RefObject, useId } from "react";
import CrossIcon from "../icons/cross-icon";

export type ModalRef = RefObject<HTMLDialogElement | null>;

const PLACEMENTS = {
  centre: "m-auto w-[min(36rem,calc(100vw-2rem))] border-2 rounded-[8px]",
  top: "mt-0 mb-auto w-full max-w-full border-b",
};

type ModalProps = {
  // Open it with dialogRef.current.showModal(), and close it with .close().
  dialogRef: ModalRef;
  title: string;
  centreTitle?: boolean;
  // "top" is a full-width panel at the top of the screen.
  placement?: "centre" | "top";
  children: ReactNode;
};

// Over the page, scrolling when it's too tall. showModal() keeps focus inside, closes on Escape,
// and gives focus back to where it was.
const Modal = ({
  dialogRef,
  title,
  centreTitle,
  placement = "centre",
  children,
}: ModalProps) => {
  const titleId = useId();
  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      // The content fills the dialog, so a click on the dialog itself is on its backdrop.
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      className={
        "max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain border-border bg-surface " +
        `text-text backdrop:bg-scrim ${PLACEMENTS[placement]}`
      }
    >
      <div className="flex flex-col gap-3 p-4">
        {/* Equal side columns, so a centred title ignores the close button's width. */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center">
          <h2
            id={titleId}
            className={`text-lg font-bold ${centreTitle ? "col-start-2" : "col-span-2"}`}
          >
            {title}
          </h2>
          <button
            type="button"
            aria-label={`Close ${title}`}
            onClick={() => dialogRef.current?.close()}
            className="col-start-3 justify-self-end grid place-items-center border border-border bg-surface-raised rounded-[6px] p-2 cursor-pointer"
          >
            <CrossIcon />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
};

export default Modal;
