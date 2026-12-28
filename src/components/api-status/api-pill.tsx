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
  { icon: ReactNode; description: string; className: string }
> = {
  loading: {
    icon: <Spinner />,
    description: "loading",
    className: "border-border text-muted",
  },
  connected: {
    icon: <TickIcon />,
    description: "connected",
    className: "border-success text-success",
  },
  failed: {
    icon: <CrossIcon />,
    description: "not connected",
    className: "border-danger text-danger",
  },
};

const ApiPill = ({ status }: ApiPillProps) => {
  const { icon, description, className } = APPEARANCE[status];
  return (
    <span
      title={`API ${description}`}
      className={`inline-flex items-center gap-1 border rounded-full px-2 py-0.5 text-sm ${className}`}
    >
      API<span className="sr-only"> {description}</span>
      {icon}
    </span>
  );
};

export default ApiPill;
