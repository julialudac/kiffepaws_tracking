"use client"

import React from 'react';
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog"

export function EditDialog({ title, trigger, updateFunc, children }: {
  title: string,
  trigger: React.ReactNode,
  updateFunc: () => void,
  children: React.ReactNode,
}) {
  const [open, setOpen] = React.useState(false);

  const saveEdit = () => {
    updateFunc();
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {/* asChild merges the trigger's onClick/aria props onto `trigger` itself instead of
          wrapping it in DialogTrigger's own <button>, which would otherwise nest buttons. */}
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent onInteractOutside={(e) => { e.preventDefault() }}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        {children}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            Annuler
          </Button>
          <Button type="button" onClick={saveEdit}>
            Enregistrer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
