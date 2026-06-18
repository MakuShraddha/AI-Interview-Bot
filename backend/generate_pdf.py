from reportlab.pdfgen.canvas import Canvas
c = Canvas('test-upload.pdf')
c.drawString(100, 750, 'Hello PDF')
c.drawString(100, 730, 'test@example.com')
c.drawString(100, 710, '123-456-7890')
c.drawString(100, 690, 'Skills: Python, JavaScript')
c.save()
print('created test-upload.pdf')
