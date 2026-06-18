from pathlib import Path

objs = [
    (1, b"<< /Type /Catalog /Pages 2 0 R >>"),
    (2, b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>"),
    (3, b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>"),
]

stream = b"BT\n/F1 12 Tf\n72 700 Td\n(Hello PDF) Tj\nET\n"
stream_length = str(len(stream)).encode('ascii')
obj4 = (4, b"<< /Length " + stream_length + b" >>\nstream\n" + stream + b"endstream")
obj5 = (5, b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>")

objects = objs + [obj4, obj5]

content = b"%PDF-1.1\n"
positions = []
for num, body in objects:
    positions.append(len(content))
    content += f"{num} 0 obj\n".encode('ascii')
    content += body + b"\nendobj\n"

xref_offset = len(content)
content += b"xref\n0 6\n"
content += b"0000000000 65535 f \n"
for pos in positions:
    content += f"{pos:010d} 00000 n \n".encode('ascii')
content += b"trailer\n<< /Size 6 /Root 1 0 R >>\n"
content += f"startxref\n{xref_offset}\n%%EOF\n".encode('ascii')

Path('test-upload.pdf').write_bytes(content)
print('created test-upload.pdf', len(content), 'xref', xref_offset)
