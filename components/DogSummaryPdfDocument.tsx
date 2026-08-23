import React from "react";
import { Document, Page, Text, pdf } from "@react-pdf/renderer";
import { Dog } from "@/entities/entitites";
import { pdfStyles, parseMarkdownToPdfBlocks } from "./MarkdownPdfContent";

export function DogSummaryPdfDocument({ dog }: { dog: Dog }) {
  return (
    <Document>
      <Page size="A4" style={pdfStyles.page}>
        <Text style={pdfStyles.title}>Synthèse de {dog.name}</Text>
        <Text style={pdfStyles.date}>{dog.summaryUpdatedAt ? `Dernière modification : ${dog.summaryUpdatedAt}` : "Aucune modification"}</Text>
        {parseMarkdownToPdfBlocks(dog.summary || "*Aucune synthèse disponible.*")}
      </Page>
    </Document>
  );
}

export async function downloadDogSummaryAsPdf(dog: Dog, filename: string) {
  const blob = await pdf(<DogSummaryPdfDocument dog={dog} />).toBlob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
