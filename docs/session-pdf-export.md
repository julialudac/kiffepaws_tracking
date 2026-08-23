# Session PDF Export

## Context

Each session card (title, date, Markdown content — see [markdown-rendering.md](./markdown-rendering.md)) needs to be downloadable as a PDF, with real, selectable text rather than a scanned-looking image.

Three different approaches were tried before settling on a final solution.

---

## Considered Solutions

### 1. `html2pdf.js` (rasterize the DOM with `html2canvas`)

Flow:

```
DOM element (title + date + content)
   |
   v
html2canvas (paints the DOM onto a <canvas>)
   |
   v
canvas -> raster image
   |
   v
jsPDF embeds the image as a PDF page
```

```tsx
async function downloadElementAsPdf(element: HTMLElement, filename: string) {
  const { default: html2pdf } = await import('html2pdf.js')
  html2pdf().from(element).set({ filename }).save()
}
```

#### Advantages

* Minimal code — just point it at an existing DOM node.
* Visually matches on-screen styling exactly, since it captures the real rendered CSS.

#### Drawbacks

* `html2canvas`'s color parser doesn't understand the `oklch()` / `lab()` color functions used by the Tailwind v4 / shadcn theme, throwing `Attempting to parse an unsupported color function`. Working around it required aliasing `html2canvas` to the `html2canvas-pro` fork via `turbopack.resolveAlias` in `next.config.ts`.
* Fundamentally produces a **raster image**, not text — the resulting PDF's "text" cannot be selected, searched, or copied.

This solution was rejected: the text-selection requirement can never be met by an image-based PDF, regardless of the color-parsing workaround.

---

### 2. Browser print-to-PDF (`window.print()` + print-scoped CSS)

Flow:

```
Click "Download PDF"
   |
   v
Add a `.print-area` class to the title/date/content wrapper
   |
   v
window.print() -> browser's native print engine
   |
   v
User picks "Save as PDF" in the OS print dialog
```

```css
@media print {
  body * { visibility: hidden; }
  .print-area, .print-area * { visibility: visible; }
  .print-area { position: absolute; left: 0; top: 0; width: 100%; }
}
```

#### Advantages

* Real, selectable text — rendered by the browser itself, not rasterized.
* No new dependency — uses the browser's built-in print engine.
* No CSS color-function issues, since nothing rasterizes computed styles.

#### Drawbacks

* The rest of the page is hidden with `visibility: hidden`, but hidden elements still occupy their layout height, so the print job paginated across the *entire* original page height — producing several trailing blank pages. Also forcing `height: 0` on hidden elements only partially helped and stayed fragile.
* Opens the OS print dialog instead of downloading directly — the user must manually choose "Save as PDF" and confirm a filename (`document.title` is only used as a *suggested* filename, not an actual download name).
* Print rendering and pagination behavior differs across browsers and operating systems, making a consistent result hard to guarantee.

This solution was rejected: the blank-page pagination bug could not be reliably fixed with CSS alone, and relying on the browser's print engine left too much variation across environments.

---

## Final Solution: `@react-pdf/renderer` with a Markdown-to-PDF-primitives mapping

`@react-pdf/renderer` doesn't understand HTML/CSS — it has its own `<Document>` / `<Page>` / `<Text>` / `<View>` component model with its own layout engine, and lays out and paginates those primitives directly rather than capturing the on-screen DOM. Since session content is stored as Markdown, it first has to be parsed and mapped to that model.

Flow:

```
Markdown string
   |
   v
unified().use(remarkParse) -> mdast tree
   |
   v
Recursive mapping: mdast nodes -> react-pdf primitives
  (heading -> <Text style=...>, paragraph -> <Text>, list -> <View> + <Text> bullets,
   strong/emphasis -> nested <Text style={bold/italic}>, ...)
   |
   v
<Document><Page>{title}{date}{mapped content}</Page></Document>
   |
   v
pdf(<SessionPdfDocument .../>).toBlob() -> Blob
   |
   v
Object URL + <a download> click -> file saved instantly
```

```tsx
export async function downloadSessionAsPdf(session: Session, index: number, filename: string) {
  const blob = await pdf(<SessionPdfDocument session={session} index={index} />).toBlob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
```

#### Advantages

* Real, selectable text — react-pdf writes actual PDF text objects, not an image.
* Automatic pagination — react-pdf's own layout engine handles page breaks, so no manual "does this overflow the page" logic is needed.
* Instant, directly-named download — no OS print dialog, no manual "Save as PDF" step.
* Consistent output across every browser and OS, since rendering doesn't depend on the browser's print engine.
* No CSS color-function issues — react-pdf has its own styling system (`StyleSheet.create`), unrelated to the app's Tailwind/oklch theme.

#### Drawbacks

* More code than the two previous solutions: since react-pdf can't render arbitrary HTML/CSS, Markdown has to be parsed into an AST (`unified` + `remark-parse`) and manually mapped to react-pdf primitives, one Markdown node type at a time.
* Styling has to be re-declared in react-pdf's own `StyleSheet` — it does not automatically inherit the app's Tailwind/shadcn styling, so the PDF's visual design can drift from the on-screen card design over time.
* Only the Markdown node types explicitly handled in the mapping (headings, paragraphs, bold/italic, lists, links, inline/block code, blockquote, horizontal rule) render correctly; any other node type falls back to rendering its children as plain text.

---

## Final Decision

PDF export uses `@react-pdf/renderer`, converting Markdown content into an AST via `unified` + `remark-parse`, then mapping it to react-pdf primitives.

This approach provides:

* real, selectable, searchable PDF text;
* automatic pagination handled by react-pdf itself;
* an instant, correctly-named download with no OS dialog;
* consistent output across browsers and operating systems;
* no dependency on browser print engines or DOM rasterization.

The Markdown-to-PDF mapping itself (`renderInline`/`renderBlocks`/`parseMarkdownToPdfBlocks`, plus the shared `pdfStyles`) lives in `components/MarkdownPdfContent.tsx`, since it's not session-specific — `components/SessionPdfDocument.tsx` and `components/DogSummaryPdfDocument.tsx` (dog summary export) both build their `<Document>`/`<Page>` on top of it.
