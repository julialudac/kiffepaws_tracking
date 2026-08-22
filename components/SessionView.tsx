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
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { removeSessionById, updateSessionById } from '@/actions';
import ReactMarkdown from "react-markdown";
import { downloadSessionAsPdf } from './SessionPdfDocument';
import { EditDialog } from './EditDialog';
import { DeleteDialog } from './DeleteDialog';

export function SessionView({ session, index }: { session: Session, index: number }) {
  const titleInputRef = React.useRef<HTMLInputElement>(null)
  const dateInputRef = React.useRef<HTMLInputElement>(null)
  const contentInputRef = React.useRef<HTMLTextAreaElement>(null)

  const removeSession = (sessionId: number) => {
    removeSessionById(sessionId);
  }

  const saveEdit = () => {
    updateSessionById(session.id, {
      theme: titleInputRef.current?.value || undefined,
      date: dateInputRef.current?.value || undefined,
      content: contentInputRef.current?.value || undefined,
    });
  }

  return (
    <Card key={session.id}>
        <CardAction>
          <EditDialog title="Modifier la séance" trigger={<Button>✏️ Modifier</Button>} updateFunc={saveEdit}>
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
          </EditDialog>
        </CardAction>
        <CardAction>
          <DeleteDialog
            title="Supprimer cette séance ?"
            description="Souhaitez-vous vraiment supprimer cette séance ?"
            trigger={<Button>🗑️ Supprimer</Button>}
            onConfirm={() => removeSession(session.id)}
          />
        </CardAction>
        <CardAction><Button onClick={() => downloadSessionAsPdf(session, index, `CR-${session.date.replaceAll('/', '-')}-${session.theme}.pdf`)}>📄 Télécharger en PDF</Button></CardAction>
        <CardTitle>Séance n°{index + 1} - {session.theme}</CardTitle>
        <CardDescription>{session.date}</CardDescription>
        <CardContent className="prose"><ReactMarkdown>{session.content}</ReactMarkdown></CardContent>
    </Card>
  )
}
