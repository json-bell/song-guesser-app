type PinIconProps = {
  isFilled?: boolean;
  className?: string;
};

// Takes the surrounding text's size and colour.
const PinIcon = ({ isFilled = false, className = "" }: PinIconProps) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={`inline-block size-[1em] ${className}`}
  >
    <path
      d="M5 2h6M6 2v4L3.5 9.5h9L10 6V2"
      fill={isFilled ? "currentColor" : "none"}
    />
    <path d="M8 9.5v5" />
  </svg>
);

export default PinIcon;
