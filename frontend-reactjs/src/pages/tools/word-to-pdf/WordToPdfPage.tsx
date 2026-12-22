import { DocumentConverterPage } from "../_shared-document/DocumentConverterPage";
import { MAX_DOCUMENT_FILES } from "../_shared-document/useDocumentConverter";

export default function WordToPdfPage() {
  return (
    <DocumentConverterPage
      currentPath="/tools/word-to-pdf"
      headingText="Tarik dan lepas file Word ke sini atau klik untuk memilih"
      description={`Format Word (.doc, .docx) • Maks. ${MAX_DOCUMENT_FILES} berkas per konversi`}
      accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      config={{
        endpoint: "/document/word-to-pdf",
        acceptedExtensions: [".doc", ".docx"],
        acceptedMimeTypes: [
          "application/msword",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ],
        outputExtension: ".pdf",
        zipFileName: "converted-word-to-pdf-files.zip",
        sourceLabel: "Word",
        targetLabel: "PDF",
      }}
    />
  );
}
