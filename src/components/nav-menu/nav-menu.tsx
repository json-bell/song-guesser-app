"use client";

import { useRef } from "react";
import MenuIcon from "../icons/menu-icon";
import Modal from "../modal/modal";
import NavLinks from "../nav-links/nav-links";

type NavMenuProps = {
  onViewTutorial: () => void;
  // For the button only: hiding an open modal would leave the page behind it blocked.
  buttonClassName?: string;
};

// The burger button, and the links it drops down over the header.
const NavMenu = ({ onViewTutorial, buttonClassName = "" }: NavMenuProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        aria-label="Menu"
        title="Menu"
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
        className={`grid place-items-center border border-border bg-surface-raised rounded-[6px] p-2 text-lg cursor-pointer ${buttonClassName}`}
      >
        <MenuIcon />
      </button>
      <Modal dialogRef={dialogRef} title="Menu" placement="top">
        {/* The rows reach the panel's edges. */}
        <nav className="-mx-4 -mb-4 border-t border-border">
          <NavLinks
            onNavigate={close}
            onViewTutorial={() => {
              close();
              onViewTutorial();
            }}
            linkClassName={
              "block w-full px-4 py-3 text-left cursor-pointer hover:bg-surface-raised " +
              "not-last:border-b not-last:border-border aria-[current=page]:font-bold"
            }
          />
        </nav>
      </Modal>
    </>
  );
};

export default NavMenu;
