type MenuIconProps = {
  className?: string;
};

// Takes the surrounding text's size and colour.
const MenuIcon = ({ className = "" }: MenuIconProps) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    aria-hidden="true"
    className={`inline-block size-[1em] ${className}`}
  >
    <path d="M2 4h12M2 8h12M2 12h12" />
  </svg>
);

export default MenuIcon;
