import { DocumentConverterPage } from "../_shared-document/DocumentConverterPage";
import { MAX_DOCUMENT_FILES } from "../_shared-document/useDocumentConverter";

export default function ExcelToPdfPage() {
  return (
    <DocumentConverterPage
      currentPath="/tools/excel-to-pdf"
      headingText="Tarik dan lepas file Excel ke sini atau klik untuk memilih"
      description={`Format Excel (.xls, .xlsx) • Maks. ${MAX_DOCUMENT_FILES} berkas per konversi`}
      accept=".xls,.xlsx,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      config={{
        endpoint: "/document/excel-to-pdf",
        acceptedExtensions: [".xls", ".xlsx"],
        acceptedMimeTypes: [
          "application/vnd.ms-excel",
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        ],
        outputExtension: ".pdf",
        zipFileName: "converted-excel-to-pdf-files.zip",
        sourceLabel: "Excel",
        targetLabel: "PDF",
      }}
    />
  );
}
