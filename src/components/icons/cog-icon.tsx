type CogIconProps = {
  className?: string;
};

// Takes the surrounding text's size and colour.
const CogIcon = ({ className = "" }: CogIconProps) => (
  <svg
    viewBox="0 0 16 16"
    fill="currentColor"
    fillRule="evenodd"
    stroke="currentColor"
    strokeWidth={0.8}
    strokeLinejoin="round"
    aria-hidden="true"
    className={`inline-block size-[1em] ${className}`}
  >
    {/* Eight teeth, then the hole. */}
    <path d="M6.69 3.07 6.78.9h2.44l.09 2.17 1.25.52 1.6-1.47 1.72 1.72-1.47 1.6.52 1.25 2.17.09v2.44l-2.17.09-.52 1.25 1.47 1.6-1.72 1.72-1.6-1.47-1.25.52-.09 2.17H6.78l-.09-2.17-1.25-.52-1.6 1.47-1.72-1.72 1.47-1.6-.52-1.25L.9 9.22V6.78l2.17-.09.52-1.25-1.47-1.6 1.72-1.72 1.6 1.47ZM8 5.6a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8Z" />
  </svg>
);

export default CogIcon;
