import { DocumentConverterPage } from "../_shared-document/DocumentConverterPage";
import { MAX_DOCUMENT_FILES } from "../_shared-document/useDocumentConverter";

export default function PdfToPowerPointPage() {
  return (
    <DocumentConverterPage
      currentPath="/tools/pdf-to-powerpoint"
      headingText="Tarik dan lepas file PDF ke sini atau klik untuk memilih"
      description={`Format PDF • Maks. ${MAX_DOCUMENT_FILES} berkas per konversi`}
      accept="application/pdf,.pdf"
      config={{
        endpoint: "/document/pdf-to-powerpoint",
        acceptedExtensions: [".pdf"],
        acceptedMimeTypes: ["application/pdf"],
        outputExtension: ".pptx",
        zipFileName: "converted-powerpoint-files.zip",
        sourceLabel: "PDF",
        targetLabel: "PowerPoint",
      }}
    />
  );
}
