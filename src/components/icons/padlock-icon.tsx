type PadlockIconProps = {
  className?: string;
};

// Takes the surrounding text's size and colour.
const PadlockIcon = ({ className = "" }: PadlockIconProps) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={`inline-block size-[1em] ${className}`}
  >
    <path d="M5 7V5a3 3 0 0 1 6 0v2" />
    <rect x="3" y="7" width="10" height="7" rx="1.5" fill="currentColor" />
  </svg>
);

export default PadlockIcon;
