"use client"

import React from 'react';
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog"

function EditDialog({ title, trigger, updateFunc, children }: {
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
      <DialogContent onInteractOutside={(e) => { e.preventDefault() }} onEscapeKeyDown={(e) => { e.preventDefault() }}>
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

export function EditCommand({ title, updateFunc, children }: {
  title: string,
  updateFunc: () => void,
  children: React.ReactNode,
}) {
  return (
    <EditDialog title={title} trigger={<Button>✏️ {title}</Button>} updateFunc={updateFunc}>
      {children}
    </EditDialog>
  )
}

export function AddCommand({ title, updateFunc, children }: {
  title: string,
  updateFunc: () => void,
  children: React.ReactNode,
}) {
  return (
    <EditDialog title={title} trigger={<Button>➕ {title}</Button>} updateFunc={updateFunc}>
      {children}
    </EditDialog>
  )
}

function DeleteDialog({ title, description, trigger, onConfirm }: {
  title: string,
  description: string,
  trigger: React.ReactNode,
  onConfirm: () => void,
}) {
  const [open, setOpen] = React.useState(false);

  const confirmDelete = () => {
    onConfirm();
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {/* asChild merges the trigger's onClick/aria props onto `trigger` itself instead of
          wrapping it in DialogTrigger's own <button>, which would otherwise nest buttons. */}
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent onInteractOutside={(e) => { e.preventDefault() }} onEscapeKeyDown={(e) => { e.preventDefault() }}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            Annuler
          </Button>
          <Button type="button" onClick={confirmDelete}>
            Supprimer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function RemoveCommand({ title, description, onConfirm }: {
  title: string,
  description: string,
  onConfirm: () => void,
}) {
  return (
    <DeleteDialog title={title} description={description} trigger={<Button>🗑️ {title}</Button>} onConfirm={onConfirm} />
  )
}
