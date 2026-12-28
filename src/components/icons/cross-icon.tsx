type CrossIconProps = {
  className?: string;
};

// Takes the surrounding text's size and colour.
const CrossIcon = ({ className = "" }: CrossIconProps) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    strokeLinecap="round"
    aria-hidden="true"
    className={`inline-block size-[1em] ${className}`}
  >
    <path d="m4 4 8 8M12 4l-8 8" />
  </svg>
);

export default CrossIcon;
