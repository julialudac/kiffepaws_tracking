"use client"

import { CustomerStatus } from '../entities/entitites';
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList
} from "@/components/ui/combobox";
import { StatusFilterBadge, statusOptions } from './StatusBadge';

export type SortOption = { value: "registration" | "lastSession", label: string };
export type SortKey = SortOption["value"];

// Array of {value, label}, not a Map: Base UI's Combobox `items` prop requires a plain array
// anyway (for ComboboxList's render-prop), and a Map would just be an extra representation to
// keep in sync with it for no real gain at this size (same shape `forfaits` uses in CustomerViews).
const sortOptions: SortOption[] = [
  { value: "registration", label: "Date d'inscription" },
  { value: "lastSession", label: "Date de dernière séance" },
];

function SortControl({ sortBy, onSortByChange }: {
  sortBy: SortKey,
  onSortByChange: (value: SortKey) => void,
}) {
  return (
    <div className="flex items-center gap-2">
      Trier par
      <Combobox
        items={sortOptions}
        value={sortBy}
        onValueChange={(value) => onSortByChange(value as SortKey)}
        itemToStringLabel={(value) => sortOptions.find((option) => option.value === value)?.label ?? value}
      >
        <ComboboxInput readOnly />
        <ComboboxContent>
          <ComboboxList>
            {(option: SortOption) => (
              <ComboboxItem key={option.value} value={option.value}>
                {option.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}

function FilterControl({ counts, visibleStatuses, onToggleStatus }: {
  counts: Record<CustomerStatus, number>,
  visibleStatuses: Record<CustomerStatus, boolean>,
  onToggleStatus: (status: CustomerStatus) => void,
}) {
  return (
    <div className="flex items-center gap-2">
      Filtrer par
      <span className="text-sm text-gray-500">Statut :</span>
      {statusOptions.map((status) => (
        <StatusFilterBadge
          key={status}
          status={status}
          count={counts[status]}
          visible={visibleStatuses[status]}
          onToggle={() => onToggleStatus(status)}
        />
      ))}
    </div>
  );
}

export function CustomerListControls({ counts, sortBy, onSortByChange, visibleStatuses, onToggleStatus }: {
  counts: Record<CustomerStatus, number>,
  sortBy: SortKey,
  onSortByChange: (value: SortKey) => void,
  visibleStatuses: Record<CustomerStatus, boolean>,
  onToggleStatus: (status: CustomerStatus) => void,
}) {
  return (
    <div className="flex items-center gap-4 mt-2 flex-wrap">
      <SortControl sortBy={sortBy} onSortByChange={onSortByChange} />
      <FilterControl counts={counts} visibleStatuses={visibleStatuses} onToggleStatus={onToggleStatus} />
    </div>
  );
}
