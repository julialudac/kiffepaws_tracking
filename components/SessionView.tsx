"use client"

import React from 'react';
import { Session } from '../entities/entitites';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { removeSessionById, updateSessionById } from '@/actions';
import ReactMarkdown from "react-markdown";

async function downloadElementAsPdf(element: HTMLElement, filename: string) {
  // The module's default export is a factory function, so we destructure
  // `default` out of the resolved module object and rename it to `html2pdf`.
  const { default: html2pdf } = await import('html2pdf.js')
  html2pdf().from(element).set({ filename }).save()
}

export function SessionView({ session, index }: { session: Session, index: number }) {
  const [deleteOpen, setDeleteOpen] = React.useState(false)
  const [editOpen, setEditOpen] = React.useState(false)
  const titleInputRef = React.useRef<HTMLInputElement>(null)
  const dateInputRef = React.useRef<HTMLInputElement>(null)
  const contentInputRef = React.useRef<HTMLTextAreaElement>(null)
  const pdfContentRef = React.useRef<HTMLDivElement>(null)

  const removeSession = (sessionId: number) => {
    removeSessionById(sessionId);
  }

  const saveEdit = () => {
    updateSessionById(session.id, {
      theme: titleInputRef.current?.value || undefined,
      date: dateInputRef.current?.value || undefined,
      content: contentInputRef.current?.value || undefined,
    });
    setEditOpen(false);
  }

  return (
    <>
      <Card key={session.id}>
        <CardAction><Button onClick={() => setEditOpen(true)}>✏️ Modifier</Button></CardAction>
        <CardAction><Button onClick={() => setDeleteOpen(true)}>🗑️ Supprimer</Button></CardAction>
        <CardAction><Button onClick={() => downloadElementAsPdf(pdfContentRef.current!, `CR-${session.date.replace('/', '-')}-${session.theme}.pdf`)}>📄 Télécharger en PDF</Button></CardAction>
        <div ref={pdfContentRef} className="flex flex-col gap-(--card-spacing)">
        <CardTitle>Séance n°{index + 1} - {session.theme}</CardTitle>
        <CardDescription>{session.date}</CardDescription>
          <CardContent className="prose"><ReactMarkdown>{session.content}</ReactMarkdown></CardContent>
        </div>
      </Card>
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer cette séance ?</DialogTitle>
            <DialogDescription>Souhaitez-vous vraiment supprimer cette séance ?</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDeleteOpen(false)}>
              Annuler
            </Button>
            <Button type="button" onClick={() => { removeSession(session.id); setDeleteOpen(false) }}>
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifier la séance</DialogTitle>
          </DialogHeader>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="edit-title">Titre</FieldLabel>
              <Input id="edit-title" ref={titleInputRef} type="text" defaultValue={session.theme} />
            </Field>
            <Field>
              <FieldLabel htmlFor="edit-date">Date</FieldLabel>
              <Input id="edit-date" ref={dateInputRef} type="text" defaultValue={session.date} />
            </Field>
            <Field>
              <FieldLabel htmlFor="edit-content">Contenu</FieldLabel>
              <Textarea id="edit-content" ref={contentInputRef} defaultValue={session.content}
                className="max-h-[260px] overflow-auto" />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>
              Annuler
            </Button>
            <Button type="button" onClick={saveEdit}>
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
