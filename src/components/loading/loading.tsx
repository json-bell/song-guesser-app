type LoadingProps = {
  label?: string;
  className?: string;
};

// The one loading indicator for the MVP: the song layout, a guess in flight, a random pick.
const Loading = ({ label = "Loading", className = "" }: LoadingProps) => (
  <span role="status" className={`text-muted animate-pulse ${className}`}>
    {label}…
  </span>
);

export default Loading;
