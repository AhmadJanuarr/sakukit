import os
import sys
import tempfile


def convert_pdf_to_word(input_pdf: str, output_docx: str) -> None:
    from pdf2docx import Converter

    cv = Converter(input_pdf)
    try:
        cv.convert(output_docx, start=0, end=None)
    finally:
        cv.close()


def convert_pdf_to_excel(input_pdf: str, output_xlsx: str) -> None:
    import openpyxl
    import pdfplumber

    wb = openpyxl.Workbook()
    # Hapus sheet default setelah sheet baru dibuat
    default_sheet = wb.active
    has_data = False

    with pdfplumber.open(input_pdf) as pdf:
        for page_idx, page in enumerate(pdf.pages, start=1):
            tables = page.extract_tables() or []
            if tables:
                for table_idx, table in enumerate(tables, start=1):
                    title = f"Page{page_idx}_T{table_idx}"[:31]
                    ws = wb.create_sheet(title=title)
                    has_data = True
                    for row in table:
                        ws.append([cell if cell is not None else "" for cell in row])
            else:
                text = page.extract_text() or ""
                lines = [line.strip() for line in text.splitlines() if line.strip()]
                if lines:
                    ws = wb.create_sheet(title=f"Page{page_idx}"[:31])
                    has_data = True
                    for line in lines:
                        ws.append([line])

    if has_data and default_sheet is not None:
        wb.remove(default_sheet)
    elif default_sheet is not None:
        default_sheet.title = "Empty"
        default_sheet.append(["Tidak ada teks atau tabel yang dapat diekstrak dari PDF."])

    wb.save(output_xlsx)


def convert_pdf_to_powerpoint(input_pdf: str, output_pptx: str) -> None:
    import fitz  # pymupdf
    from pptx import Presentation
    from pptx.util import Inches

    doc = fitz.open(input_pdf)
    prs = Presentation()
    blank_layout = prs.slide_layouts[6]

    try:
        with tempfile.TemporaryDirectory() as tmp_dir:
            for idx, page in enumerate(doc):
                rect = page.rect
                width_in = rect.width / 72.0
                height_in = rect.height / 72.0

                if idx == 0:
                    prs.slide_width = Inches(width_in)
                    prs.slide_height = Inches(height_in)

                pix = page.get_pixmap(dpi=150)
                img_path = os.path.join(tmp_dir, f"page_{idx + 1}.png")
                pix.save(img_path)

                slide = prs.slides.add_slide(blank_layout)
                slide.shapes.add_picture(
                    img_path,
                    Inches(0),
                    Inches(0),
                    width=prs.slide_width,
                    height=prs.slide_height,
                )
    finally:
        doc.close()

    prs.save(output_pptx)


def main() -> None:
    if len(sys.argv) != 4:
        print("Usage: pdf_converter.py <pdf-to-word|pdf-to-excel|pdf-to-powerpoint> <input> <output>", file=sys.stderr)
        sys.exit(1)

    mode, input_path, output_path = sys.argv[1], sys.argv[2], sys.argv[3]

    if mode == "pdf-to-word":
        convert_pdf_to_word(input_path, output_path)
    elif mode == "pdf-to-excel":
        convert_pdf_to_excel(input_path, output_path)
    elif mode == "pdf-to-powerpoint":
        convert_pdf_to_powerpoint(input_path, output_path)
    else:
        print(f"Unsupported mode: {mode}", file=sys.stderr)
        sys.exit(2)


if __name__ == "__main__":
    main()
