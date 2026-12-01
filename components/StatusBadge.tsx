import { Circle, Pause, Check, Footprints, type LucideIcon } from "lucide-react";
import { CustomerStatus } from "@/entities/entitites";

type StatusStyle = {
  label: string;
  className: string;
  Icon: LucideIcon;
};

export const statusConfig: Record<CustomerStatus, StatusStyle> = {
  active: { label: "Actif", className: "bg-green-100 text-green-800", Icon: Circle },
  paused: { label: "En pause", className: "bg-amber-100 text-amber-800", Icon: Pause },
  finished: { label: "Terminé", className: "bg-gray-100 text-gray-600", Icon: Check },
  // Customers with only educative walks left: not urgent, and a good fit to pair with another
  // customer's session — distinct from "active" (which implies real training sessions remaining).
  walks: { label: "Balades", className: "bg-blue-100 text-blue-800", Icon: Footprints },
};

export const statusOptions = Object.keys(statusConfig) as CustomerStatus[];

export function StatusBadge({ status }: { status: CustomerStatus }) {
  const { label, className, Icon } = statusConfig[status];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${className}`}>
      <Icon className="h-3 w-3" aria-hidden />
      {label}
    </span>
  );
}

// A clickable, toggleable StatusBadge used as a filter chip: shows the normal badge colors when
// included in the filter, grayed out and crossed out when excluded.
export function StatusFilterBadge({ status, count, visible, onToggle }: {
  status: CustomerStatus;
  count: number;
  visible: boolean;
  onToggle: () => void;
}) {
  const { label, className, Icon } = statusConfig[status];
  return (
    <button
      type="button"
      aria-pressed={visible}
      onClick={onToggle}
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium transition-colors ${visible ? className : "bg-gray-50 text-gray-400 line-through"}`}
    >
      <Icon className="h-3 w-3" aria-hidden />
      {label} ({count})
    </button>
  );
}
