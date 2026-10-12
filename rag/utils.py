def chunk_text(text, max_chars=1000, overlap=150):
    """
    Split text into overlapping chunks of at most max_chars characters.
    The end of one chunk is repeated at the start of the next, so a sentence
    cut at a boundary still appears whole in one of the chunks.
    """
    text = " ".join(text.split())  # collapse all whitespace/newlines into single spaces
    if not text:
        return []

    chunks = []
    start = 0
    length = len(text)

    while start < length:
        end = min(start + max_chars, length)
        if end < length:
            # prefer to cut at a space, so we don't split a word in half
            cut = text.rfind(" ", start + max_chars // 2, end)
            if cut != -1:
                end = cut
        chunk = text[start:end].strip()
        if chunk:
            chunks.append(chunk)
        if end >= length:
            break
        start = max(end - overlap, start + 1)
        # move the next chunk's start forward to a word boundary
        next_space = text.find(" ", start, end)
        if next_space != -1:
            start = next_space + 1

    return chunks