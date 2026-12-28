type SpinnerProps = {
  className?: string;
};

// Takes the surrounding text's size and colour, so resize it with a text class (`text-2xl`).
// Decorative: the text next to it says what's loading.
const Spinner = ({ className = "" }: SpinnerProps) => (
  <span
    aria-hidden="true"
    className={`inline-block size-[1em] rounded-full border-2 border-current border-t-transparent animate-spin motion-reduce:animate-pulse ${className}`}
  />
);

export default Spinner;
