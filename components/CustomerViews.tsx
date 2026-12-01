"use client"

import React from 'react';
import { CustomerForfait, CustomerStatus, Forfait } from '../entities/entitites';
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList
} from "@/components/ui/combobox";
import { Button } from "@/components/ui/button"
import { ChevronDownIcon } from 'lucide-react';
import Link from 'next/link';
import { ForfaitView } from './ForfaitView';
import { Field, FieldGroup, FieldLabel } from './ui/field';
import { addForfaitToCustomer, updateCustomerStatus } from '@/actions';
import { DocumentsView } from './DocumentsView';
import { CustomerDTO } from '@/dto/dto';
import { DogSummaryView } from './DogSummaryView';
import { AddCommand, EditCommand } from './CommandButtons';
import { StatusBadge, StatusFilterBadge, statusConfig, statusOptions } from './StatusBadge';

// TODO about dialog footer : dups in several components
// TODO refactor dups here
// Note : There is a Radix UI bug that prevents to select an element in a combobox which is inside a dialog, with mouse and we have to select with keyboard!
// See https://github.com/shadcn-ui/ui/issues/1748 . Same issue with a drawer instead of a dialog.
function CustomerCard({ customer, open, onOpenChange, actions, forfaits }: { customer: CustomerDTO, open: boolean, onOpenChange: (open: boolean) => void, actions?: React.ReactNode, forfaits: Forfait[] }) {
  const newForfaitTypeRef = React.useRef<HTMLInputElement>(null);
  const statusSelectRef = React.useRef<HTMLSelectElement>(null);
  const ongoingForfaits = customer.customerForfaits?.filter((f) => !f.isPassed) ?? [];
  const passedForfaits = customer.customerForfaits?.filter((f) => f.isPassed) ?? [];

  const addNewForfait = () => {
    const selectedForfaitName = newForfaitTypeRef.current!.value;
    if (!selectedForfaitName) {
      alert("Veuillez sélectionner un type de forfait.");
      return;
    }
    const selectedForfait: Forfait = forfaits.find(forfait => forfait.name === selectedForfaitName)!;
    addForfaitToCustomer(customer.id, selectedForfait);
  }

  const saveStatus = () => {
    updateCustomerStatus(customer.id, statusSelectRef.current!.value as CustomerStatus);
  }


  return (
    // Keep each customer card full-width so it doesn't shrink to the width of the longest collapsed line. -> w-full
    <>
      <Card key={customer.id} className="w-full bg-blue-50/70">
        {actions && <CardAction>{actions}</CardAction>}
        <Collapsible open={open} onOpenChange={onOpenChange}>
          <CollapsibleTrigger asChild>
            {/* The group class lets the chevron react to the trigger's open/closed state. */}
            <CardHeader className="group">
              <CardTitle className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  {customer.firstname} & {customer.dog.name}
                  <StatusBadge status={customer.status} />
                </span>
                <em className="text-sm text-gray-500">{customer.lastSessionDate ? `Dernière séance : ${customer.lastSessionDate}` : "Aucune séance passée"}</em>
                <ChevronDownIcon className="size-4 shrink-0 transition-transform duration-200 group-data-[state=open]:rotate-180" />
              </CardTitle>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent>
              <EditCommand title="Modifier le statut" updateFunc={saveStatus}>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="customer-status">Statut</FieldLabel>
                    {/* Plain native select, not the Combobox used elsewhere: its dropdown is
                        OS-rendered, not a portaled popup, so it isn't affected by the unresolved
                        dialog-combobox mouse-click bug — and with only 3 fixed options there's no
                        need for Combobox's searchable/type-ahead filtering anyway. */}
                    <select
                      id="customer-status"
                      ref={statusSelectRef}
                      defaultValue={customer.status}
                      className="h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {statusOptions.map((status) => (
                        <option key={status} value={status}>{statusConfig[status].label}</option>
                      ))}
                    </select>
                  </Field>
                </FieldGroup>
              </EditCommand>
              <DocumentsView documents={customer.documents} customerId={customer.id} />
              <DogSummaryView dog={customer.dog} />
              {passedForfaits.length > 0 && (
                <Card className="mt-4 bg-orange-50/70 bg-orange-50/70">
                  <CardHeader>
                    <CardTitle>Forfaits terminés</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {passedForfaits.map((forfait: CustomerForfait) => (
                        <ForfaitView key={forfait.id} forfait={forfait} />
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
              {
                <Card className="mt-4 bg-orange-50/70 bg-orange-50/70">
                  <CardHeader>
                    <CardTitle>Forfaits en cours</CardTitle>
                    <AddCommand title="Ajouter un nouveau forfait" updateFunc={addNewForfait}>
                      <FieldGroup>
                        <Field>
                          <FieldLabel htmlFor="forfaitSelect">Type de forfait</FieldLabel>
                          <Combobox items={forfaits} name="forfaitSelect" id="forfaitSelect">
                            <ComboboxInput ref={newForfaitTypeRef} placeholder="Select a framework" />
                            <ComboboxContent>
                              <ComboboxList>
                                {(forfait: Forfait) => (
                                  <ComboboxItem key={forfait.id} value={forfait.name}>
                                    {forfait.name} ({forfait.numberOfSessions} séances)
                                  </ComboboxItem>
                                )}
                              </ComboboxList>
                            </ComboboxContent>
                          </Combobox>
                        </Field>
                      </FieldGroup>
                    </AddCommand>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {ongoingForfaits.map((forfait: CustomerForfait) => (
                        <ForfaitView key={forfait.id} forfait={forfait} />
                      ))}
                    </div>
                  </CardContent>
                </Card>
              }
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card >
    </>
  )
}

export function CustomerView({ customer, open, onOpenChange, forfaits }: { customer: CustomerDTO, open: boolean, onOpenChange: (open: boolean) => void, forfaits: Forfait[] }) {
  return (
    <CustomerCard
      customer={customer}
      open={open}
      onOpenChange={onOpenChange}
      actions={<Button variant="default"><Link href={`/customer/${customer.id}`}>Consulter</Link></Button>}
      forfaits={forfaits}
    />
  )
}

export function CustomerDetailView({ customer, forfaits }: { customer: CustomerDTO, forfaits: Forfait[] }) {
  const [open, setOpen] = React.useState(true)
  return (
    <CustomerCard
      customer={customer}
      open={open}
      onOpenChange={setOpen}
      forfaits={forfaits}
    />
  )
}

type SortOption = { value: "registration" | "lastSession", label: string };

// Array of {value, label}, not a Map: Base UI's Combobox `items` prop requires a plain array
// anyway (for ComboboxList's render-prop), and a Map would just be an extra representation to
// keep in sync with it for no real gain at this size (same shape `forfaits` uses below).
const sortOptions: SortOption[] = [
  { value: "registration", label: "Date d'inscription" },
  { value: "lastSession", label: "Date de dernière séance" },
];

export function CustomerViews({ customers, forfaits }: { customers: CustomerDTO[], forfaits: Forfait[] }) {
  const [openMap, setOpenMap] = React.useState<Record<number, boolean>>({})
  const [sortBy, setSortBy] = React.useState<SortOption["value"]>("registration")
  const [visibleStatuses, setVisibleStatuses] = React.useState<Record<CustomerStatus, boolean>>({
    active: true,
    paused: true,
    finished: true,
  });
  // lastSessionDate is already computed per customer server-side (computeLastSessionDate in actions.ts)
  // as an ISO (YYYY-MM-DD) string, so the overall last session is just the lexicographic max of those.
  const lastSessionDate = customers.reduce((latest, customer) => customer.lastSessionDate > latest ? customer.lastSessionDate : latest, "");

  const toggleStatus = (status: CustomerStatus) =>
    setVisibleStatuses((prev) => ({ ...prev, [status]: !prev[status] }));

  // Customer ids double as a registration order proxy: old seed customers have small
  // sequential ids, new ones get Date.now() timestamps, so ascending id == oldest to newest.
  const displayedCustomers = customers
    .filter((customer) => visibleStatuses[customer.status])
    .sort((a, b) => sortBy === "registration"
      ? a.id - b.id
      // Empty-string lastSessionDate (no session yet) sorts before any ISO date string, putting those customers first.
      : a.lastSessionDate < b.lastSessionDate ? -1 : a.lastSessionDate > b.lastSessionDate ? 1 : 0);

  const allOpen = displayedCustomers.length > 0 && displayedCustomers.every((customer) => openMap[customer.id])

  function toggleAll() {
    const nextOpen = !allOpen
    setOpenMap(Object.fromEntries(displayedCustomers.map((customer) => [customer.id, nextOpen])))
  }

  return (
    // Let the list container span the available width so each customer card can expand to the parent width
    // instead of adapting to the longest line of its content -> w-full max-w-3xl
    <div id="customers" className="w-full max-w-3xl">
      <div className="flex items-center justify-between gap-2">
        <h1>Suivi de clients</h1>
        <div>Date du dernier rendez-vous : {lastSessionDate || "Aucune séance passée"}</div>
        <Button variant="outline" size="sm" onClick={toggleAll}>
          {allOpen ? "Tout réduire" : "Tout développer"}
        </Button>
      </div>
      <div className="flex items-center gap-4 mt-2 flex-wrap">
        <div className="flex items-center gap-2">
          Trier par
          <Combobox
            items={sortOptions}
            value={sortBy}
            onValueChange={(value) => setSortBy(value as SortOption["value"])}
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
        <div className="flex items-center gap-2">
          Filtrer par
          <span className="text-sm text-gray-500">Statut :</span>
          {statusOptions.map((status) => (
            <StatusFilterBadge
              key={status}
              status={status}
              count={customers.filter((customer) => customer.status === status).length}
              visible={visibleStatuses[status]}
              onToggle={() => toggleStatus(status)}
            />
          ))}
        </div>
      </div>
      {displayedCustomers.length === 0 ? (
        <p className="mt-4 text-gray-500">Aucun client ne correspond aux filtres</p>
      ) : (
        displayedCustomers.map((customer) => (
          <React.Fragment key={customer.id}>
            <CustomerView
              customer={customer}
              open={!!openMap[customer.id]}
              onOpenChange={(open) => setOpenMap((prev) => ({ ...prev, [customer.id]: open }))}
              forfaits={forfaits}
            />
            <br /> <br />
          </React.Fragment>
        ))
      )}
    </div>
  )
}
