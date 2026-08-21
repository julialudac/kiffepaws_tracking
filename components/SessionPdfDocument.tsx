import React from "react";
import { Document, Page, Text, View, Link, StyleSheet, pdf } from "@react-pdf/renderer";
import { unified } from "unified";
import remarkParse from "remark-parse";
import { Session } from "@/entities/entitites";

// mdast nodes, loosely typed to avoid pulling in @types/mdast just for this.
type MdNode = {
  type: string;
  children?: MdNode[];
  value?: string;
  depth?: number;
  ordered?: boolean;
  url?: string;
};

const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 11, fontFamily: "Helvetica", lineHeight: 1.4 },
  title: { fontSize: 16, fontFamily: "Helvetica-Bold", marginBottom: 4 },
  date: { fontSize: 10, color: "#666666", marginBottom: 16 },
  paragraph: { marginBottom: 8 },
  heading1: { fontSize: 16, fontFamily: "Helvetica-Bold", marginTop: 10, marginBottom: 6 },
  heading2: { fontSize: 14, fontFamily: "Helvetica-Bold", marginTop: 8, marginBottom: 6 },
  heading3: { fontSize: 12, fontFamily: "Helvetica-Bold", marginTop: 8, marginBottom: 4 },
  heading4: { fontSize: 11, fontFamily: "Helvetica-Bold", marginTop: 8, marginBottom: 4 },
  bold: { fontFamily: "Helvetica-Bold" },
  italic: { fontFamily: "Helvetica-Oblique" },
  code: { fontFamily: "Courier", backgroundColor: "#f2f2f2" },
  codeBlock: { fontFamily: "Courier", backgroundColor: "#f2f2f2", padding: 8, marginBottom: 8 },
  listItem: { flexDirection: "row", marginBottom: 4 },
  bullet: { width: 14 },
  blockquote: { borderLeftWidth: 2, borderLeftColor: "#cccccc", paddingLeft: 8, marginBottom: 8 },
  hr: { borderBottomWidth: 1, borderBottomColor: "#cccccc", marginVertical: 8 },
});

function renderInline(nodes: MdNode[] | undefined, keyPrefix: string): React.ReactNode[] {
  if (!nodes) return [];
  return nodes.map((node, i) => {
    const key = `${keyPrefix}-${i}`;
    switch (node.type) {
      case "text":
        return node.value;
      case "break":
        return "\n";
      case "strong":
        return <Text key={key} style={styles.bold}>{renderInline(node.children, key)}</Text>;
      case "emphasis":
        return <Text key={key} style={styles.italic}>{renderInline(node.children, key)}</Text>;
      case "inlineCode":
        return <Text key={key} style={styles.code}>{node.value}</Text>;
      case "link":
        return <Link key={key} src={node.url}>{renderInline(node.children, key)}</Link>;
      default:
        return renderInline(node.children, key);
    }
  });
}

function renderBlocks(nodes: MdNode[] | undefined, keyPrefix: string, depth = 0): React.ReactNode[] {
  if (!nodes) return [];
  return nodes.map((node, i) => {
    const key = `${keyPrefix}-${i}`;
    switch (node.type) {
      case "heading": {
        const headingStyle = styles[`heading${Math.min(node.depth ?? 1, 4)}` as "heading1" | "heading2" | "heading3" | "heading4"];
        return <Text key={key} style={headingStyle}>{renderInline(node.children, key)}</Text>;
      }
      case "paragraph":
        return <Text key={key} style={styles.paragraph}>{renderInline(node.children, key)}</Text>;
      case "list":
        return (
          <View key={key} style={{ marginLeft: depth === 0 ? 0 : 12, marginBottom: 8 }}>
            {(node.children ?? []).map((item, itemIndex) => (
              <View key={`${key}-${itemIndex}`} style={styles.listItem}>
                <Text style={styles.bullet}>{node.ordered ? `${itemIndex + 1}.` : "•"}</Text>
                <View style={{ flex: 1 }}>{renderBlocks(item.children, `${key}-${itemIndex}`, depth + 1)}</View>
              </View>
            ))}
          </View>
        );
      case "blockquote":
        return <View key={key} style={styles.blockquote}>{renderBlocks(node.children, key, depth)}</View>;
      case "code":
        return <Text key={key} style={styles.codeBlock}>{node.value}</Text>;
      case "thematicBreak":
        return <View key={key} style={styles.hr} />;
      default:
        return renderBlocks(node.children, key, depth);
    }
  });
}

function parseMarkdownToPdfBlocks(markdown: string): React.ReactNode[] {
  const tree = unified().use(remarkParse).parse(markdown) as unknown as { children: MdNode[] };
  return renderBlocks(tree.children, "root");
}

export function SessionPdfDocument({ session, index }: { session: Session; index: number }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>Séance n°{index + 1} - {session.theme}</Text>
        <Text style={styles.date}>{session.date}</Text>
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
