import type { PDFDocumentProxy } from "pdfjs-dist";
import { useMemo } from "react";
import { PageThumbnail } from "./PageThumbnail";

interface PageGridProps {
  pdf: PDFDocumentProxy;
  highlightedPages: ReadonlySet<number>;
  selectable: boolean;
  onTogglePage: (pageNumber: number) => void;
}

export function PageGrid({ pdf, highlightedPages, selectable, onTogglePage }: PageGridProps) {
  const pageNumbers = useMemo(() => Array.from({ length: pdf.numPages }, (_, index) => index + 1), [pdf]);

  return (
    <ul className="grid max-h-[60vh] grid-cols-2 gap-2.5 overflow-y-auto p-3 sm:max-h-112 sm:grid-cols-3 sm:gap-3 sm:p-4 md:grid-cols-4 lg:grid-cols-6">
      {pageNumbers.map((pageNumber) => (
        <li key={pageNumber}>
          <PageThumbnail
            pdf={pdf}
            pageNumber={pageNumber}
            highlighted={highlightedPages.has(pageNumber)}
            selectable={selectable}
            onToggle={onTogglePage}
          />
        </li>
      ))}
    </ul>
  );
}
