import React from "react";
import { Document, Page, Text, pdf } from "@react-pdf/renderer";
import { Session } from "@/entities/entitites";
import { pdfStyles, parseMarkdownToPdfBlocks } from "./MarkdownPdfContent";

export function SessionPdfDocument({ session, index }: { session: Session; index: number }) {
  return (
    <Document>
      <Page size="A4" style={pdfStyles.page}>
        <Text style={pdfStyles.title}>Séance n°{index + 1} - {session.theme}</Text>
        <Text style={pdfStyles.date}>{session.date}</Text>
        {parseMarkdownToPdfBlocks(session.content)}
      </Page>
    </Document>
  );
}

export async function downloadSessionAsPdf(session: Session, index: number, filename: string) {
  const blob = await pdf(<SessionPdfDocument session={session} index={index} />).toBlob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
