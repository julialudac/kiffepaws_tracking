"use client"

import React from 'react';
import ReactMarkdown from "react-markdown";
import { Dog } from "@/entities/entitites"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { updateDogSummary } from "@/actions";
import { EditCommand } from './CommandButtons';

export const DogSummaryView = ({ dog }: { dog: Dog }) => {
  const summaryRef = React.useRef<HTMLTextAreaElement>(null);

  const saveSummary = () => {
    updateDogSummary(dog.id, summaryRef.current?.value ?? "");
  }

  return (
    <Card className="bg-yellow-50/70">
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-2">
          <span>Synthèse de {dog.name}</span>
          <em className="text-sm text-gray-500">{dog.summaryUpdatedAt ? `Dernière modification : ${dog.summaryUpdatedAt}` : "Aucune modification"}</em>
        </CardTitle>
      </CardHeader>
      <CardContent className="prose">
        <EditCommand title="Modifier la synthèse" updateFunc={saveSummary}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="dog-summary">Synthèse</FieldLabel>
              <Textarea
                id="dog-summary"
                ref={summaryRef}
                defaultValue={dog.summary}
                className="max-h-[260px] overflow-auto"
              />
            </Field>
          </FieldGroup>
        </EditCommand>
        <ReactMarkdown>{dog?.summary || "**Aucune** synthèse disponible."}</ReactMarkdown>
      </CardContent>
    </Card>
  )
}
