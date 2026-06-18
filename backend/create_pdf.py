import pathlib
obj_lines = [
    b"1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    b"2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    b"3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n",
    b"4 0 obj\n<< /Length 44 >>\nstream\nBT\n/F1 24 Tf\n100 700 Td\n(Hello PDF) Tj\nET\nendstream\nendobj\n",
    b"5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n"
]
text = b"%PDF-1.3\n"
positions = []
current = len(text)
for obj in obj_lines:
    positions.append(current)
    text += obj
xref_offset = len(text)
text += b"xref\n0 6\n0000000000 65535 f \n"
for pos in positions:
    text += f"{pos:010d} 00000 n \n".encode('ascii')
text += b"trailer\n<< /Size 6 /Root 1 0 R >>\n"
text += f"startxref\n{xref_offset}\n%%EOF\n".encode('ascii')
pathlib.Path('test-upload.pdf').write_bytes(text)
print('created', pathlib.Path('test-upload.pdf').stat().st_size, 'xref', xref_offset)
