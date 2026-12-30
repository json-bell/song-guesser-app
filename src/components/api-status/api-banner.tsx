import { ApiStatus } from "@/libs/apiStatus";
import Spinner from "../spinner/spinner";

type ApiBannerProps = {
  status: ApiStatus;
  isSlow: boolean;
  isChecking: boolean;
  onCheckAgain: () => void;
};

// Only shown when something needs explaining: a slow start or a failure.
const ApiBanner = ({
  status,
  isSlow,
  isChecking,
  onCheckAgain,
}: ApiBannerProps) => (
  // Always rendered, even when empty: screen readers only announce changes inside a
  // status region that's already on the page.
  <div role="status">
    {status === "loading" && isSlow && (
      <p className="flex items-center justify-center gap-2 px-6 py-2 border-b border-border bg-surface-raised">
        <Spinner /> Waking up the server. This can take up to a minute.
      </p>
    )}
    {status === "failed" && (
      <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-6 py-2 border-b border-danger bg-surface-raised">
        Can&apos;t reach the server.
        <button
          type="button"
          onClick={onCheckAgain}
          disabled={isChecking}
          className="border-2 border-border bg-surface rounded-[8px] px-2 cursor-pointer disabled:opacity-50"
        >
          Try again
        </button>
      </p>
    )}
  </div>
);

export default ApiBanner;
