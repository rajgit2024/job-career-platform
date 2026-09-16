from pypdf import PdfReader


def extract_text_from_pdf(file_path):
    """Extract plain text from a PDF file. Returns a single string."""
    reader = PdfReader(file_path)
    text_parts = []
    for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
            text_parts.append(page_text)
    return "\n".join(text_parts).strip()