import { DocumentConverterPage } from "../_shared-document/DocumentConverterPage";
import { MAX_DOCUMENT_FILES } from "../_shared-document/useDocumentConverter";

export default function PdfToExcelPage() {
  return (
    <DocumentConverterPage
      currentPath="/tools/pdf-to-excel"
      headingText="Tarik dan lepas file PDF ke sini atau klik untuk memilih"
      description={`Format PDF • Maks. ${MAX_DOCUMENT_FILES} berkas per konversi`}
      accept="application/pdf,.pdf"
      config={{
        endpoint: "/document/pdf-to-excel",
        acceptedExtensions: [".pdf"],
        acceptedMimeTypes: ["application/pdf"],
        outputExtension: ".xlsx",
        zipFileName: "converted-excel-files.zip",
        sourceLabel: "PDF",
        targetLabel: "Excel",
      }}
    />
  );
}
