import { ApiStatus } from "@/libs/apiStatus";
import { ReactNode } from "react";
import CrossIcon from "../icons/cross-icon";
import TickIcon from "../icons/tick-icon";
import Spinner from "../spinner/spinner";

type ApiPillProps = {
  status: ApiStatus;
};

const APPEARANCE: Record<
  ApiStatus,
  { icon: ReactNode; label: string; className: string }
> = {
  loading: {
    icon: <Spinner />,
    label: "Connecting",
    className: "border-border text-muted",
  },
  connected: {
    icon: <TickIcon />,
    label: "Online",
    className: "border-success text-success",
  },
  failed: {
    icon: <CrossIcon />,
    label: "Offline",
    className: "border-danger text-danger",
  },
};

// Whether the game's server is up. ApiBanner explains when it isn't.
const ApiPill = ({ status }: ApiPillProps) => {
  const { icon, label, className } = APPEARANCE[status];
  return (
    <span
      className={`inline-flex items-center gap-1 border rounded-full px-2 py-0.5 text-sm ${className}`}
    >
      {label}
      {icon}
    </span>
  );
};

export default ApiPill;
