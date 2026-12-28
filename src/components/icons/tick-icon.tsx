type TickIconProps = {
  className?: string;
};

// Takes the surrounding text's size and colour.
const TickIcon = ({ className = "" }: TickIconProps) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={`inline-block size-[1em] ${className}`}
  >
    <path d="M3 8.5 6.5 12 13 4.5" />
  </svg>
);

export default TickIcon;
