import type { Kit } from "@/types";

/**
 * Generate and download a PDF backline sheet for the given kit.
 * react-pdf is imported dynamically to keep it out of the SSR bundle.
 */
export async function exportKitPdf(kit: Kit): Promise<void> {
  const [{ pdf }, { createElement }, { KitPDFDocument }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("react"),
    import("@/components/pdf/KitPDFDocument"),
  ]);

  const blob = await pdf(createElement(KitPDFDocument, { kit }) as any).toBlob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${kit.title.replace(/\s+/g, "-")}-backline.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
