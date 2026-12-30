"use client";

import { useEffect, useId, useRef, useState } from "react";
import CrossIcon from "../icons/cross-icon";
import MenuIcon from "../icons/menu-icon";
import NavLinks from "../nav-links/nav-links";

type NavMenuProps = {
  onViewTutorial: () => void;
  className?: string;
};

// The burger button, and the links it drops down. The panel spans the nearest positioned
// parent, just below it: the header.
const NavMenu = ({ onViewTutorial, className = "" }: NavMenuProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = ({ target }: PointerEvent) => {
      if (!containerRef.current?.contains(target as Node)) setIsOpen(false);
    };
    const onKeyDown = ({ key }: KeyboardEvent) => {
      if (key !== "Escape") return;
      setIsOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className={className}>
      <button
        ref={buttonRef}
        type="button"
        aria-label="Menu"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((wasOpen) => !wasOpen)}
        className="grid place-items-center border border-border bg-surface-raised rounded-[6px] p-2 text-lg cursor-pointer"
      >
        {isOpen ? <CrossIcon /> : <MenuIcon />}
      </button>
      <nav
        id={panelId}
        hidden={!isOpen}
        className="absolute z-20 top-full inset-x-0 border-y border-border bg-surface shadow-lg"
      >
        <NavLinks
          onNavigate={() => setIsOpen(false)}
          onViewTutorial={() => {
            setIsOpen(false);
            // The tutorial gives focus back to whatever had it, and its link is about to go.
            buttonRef.current?.focus();
            onViewTutorial();
          }}
          linkClassName={
            "block w-full px-4 py-3 text-left cursor-pointer hover:bg-surface-raised " +
            "not-last:border-b not-last:border-border aria-[current=page]:font-bold"
          }
        />
      </nav>
    </div>
  );
};

export default NavMenu;
