import { Circle, Pause, Check, type LucideIcon } from "lucide-react";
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
