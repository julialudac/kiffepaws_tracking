import React from "react";
import { Text, View, Link, StyleSheet, Font } from "@react-pdf/renderer";
import { unified } from "unified";
import remarkParse from "remark-parse";

// react-pdf's base fonts (Helvetica, etc.) have no emoji glyphs, so any emoji in
// Markdown content (session notes, dog summaries) renders as garbled characters
// unless an emoji image source is registered. This swaps emoji runs for actual
// Twemoji images instead of trying to find them in the text font.
Font.registerEmojiSource({
  format: "png",
  url: "https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/",
});

// mdast nodes, loosely typed to avoid pulling in @types/mdast just for this.
type MdNode = {
  type: string;
  children?: MdNode[];
  value?: string;
  depth?: number;
  ordered?: boolean;
  url?: string;
};

export const pdfStyles = StyleSheet.create({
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
        return <Text key={key} style={pdfStyles.bold}>{renderInline(node.children, key)}</Text>;
      case "emphasis":
        return <Text key={key} style={pdfStyles.italic}>{renderInline(node.children, key)}</Text>;
      case "inlineCode":
        return <Text key={key} style={pdfStyles.code}>{node.value}</Text>;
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
        const headingStyle = pdfStyles[`heading${Math.min(node.depth ?? 1, 4)}` as "heading1" | "heading2" | "heading3" | "heading4"];
        return <Text key={key} style={headingStyle}>{renderInline(node.children, key)}</Text>;
      }
      case "paragraph":
        return <Text key={key} style={pdfStyles.paragraph}>{renderInline(node.children, key)}</Text>;
      case "list":
        return (
          <View key={key} style={{ marginLeft: depth === 0 ? 0 : 12, marginBottom: 8 }}>
            {(node.children ?? []).map((item, itemIndex) => (
              <View key={`${key}-${itemIndex}`} style={pdfStyles.listItem}>
                <Text style={pdfStyles.bullet}>{node.ordered ? `${itemIndex + 1}.` : "•"}</Text>
                <View style={{ flex: 1 }}>{renderBlocks(item.children, `${key}-${itemIndex}`, depth + 1)}</View>
              </View>
            ))}
          </View>
        );
      case "blockquote":
        return <View key={key} style={pdfStyles.blockquote}>{renderBlocks(node.children, key, depth)}</View>;
      case "code":
        return <Text key={key} style={pdfStyles.codeBlock}>{node.value}</Text>;
      case "thematicBreak":
        return <View key={key} style={pdfStyles.hr} />;
      default:
        return renderBlocks(node.children, key, depth);
    }
  });
}

export function parseMarkdownToPdfBlocks(markdown: string): React.ReactNode[] {
  const tree = unified().use(remarkParse).parse(markdown) as unknown as { children: MdNode[] };
  return renderBlocks(tree.children, "root");
}
