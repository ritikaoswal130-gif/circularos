import os
import re
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether, Preformatted
)
from reportlab.pdfgen import canvas

class NumberedCanvas(canvas.Canvas):
    def __init__(self, *args, **kwargs):
        super(NumberedCanvas, self).__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super(NumberedCanvas, self).showPage()
        super(NumberedCanvas, self).save()

    def draw_page_decorations(self, page_count):
        self.saveState()
        self.setFont("Helvetica", 8)
        self.setFillColor(colors.HexColor("#5A6B60"))
        
        # Running header (pages > 1)
        if self._pageNumber > 1:
            self.drawString(54, 800, "Circular OS — Academic Project Documentation (SPPU B.E. Information Technology)")
            self.setStrokeColor(colors.HexColor("#C0D0C5"))
            self.setLineWidth(0.5)
            self.line(54, 794, 541, 794)

        # Running footer
        page_str = f"Page {self._pageNumber} of {page_count}"
        self.drawRightString(541, 36, page_str)
        self.drawString(54, 36, "Confidential — Academic Submission by Ritika Oswal & Aarya Dharmadhikari")
        self.setStrokeColor(colors.HexColor("#C0D0C5"))
        self.setLineWidth(0.5)
        self.line(54, 46, 541, 46)
        self.restoreState()

def build_pdf(md_path, pdf_path, title_main, subtitle_text):
    doc = SimpleDocTemplate(
        pdf_path,
        pagesize=A4,
        leftMargin=54,
        rightMargin=54,
        topMargin=54,
        bottomMargin=54
    )

    styles = getSampleStyleSheet()
    
    # Custom styles
    primary_color = colors.HexColor("#1B4A35")
    secondary_color = colors.HexColor("#277653")
    body_color = colors.HexColor("#1F2A24")
    
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=20,
        leading=24,
        textColor=primary_color,
        alignment=1, # Center
        spaceAfter=6
    )
    
    subtitle_style = ParagraphStyle(
        'DocSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica-Oblique',
        fontSize=10.5,
        leading=14,
        textColor=colors.HexColor("#4A5D52"),
        alignment=1,
        spaceAfter=20
    )
    
    h1_style = ParagraphStyle(
        'DocH1',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=13.5,
        leading=17,
        textColor=primary_color,
        spaceBefore=12,
        spaceAfter=6,
        keepWithNext=True
    )
    
    h2_style = ParagraphStyle(
        'DocH2',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=11,
        leading=15,
        textColor=secondary_color,
        spaceBefore=10,
        spaceAfter=4,
        keepWithNext=True
    )

    h3_style = ParagraphStyle(
        'DocH3',
        parent=styles['Normal'],
        fontName='Helvetica-BoldOblique',
        fontSize=10,
        leading=13,
        textColor=colors.HexColor("#3D5548"),
        spaceBefore=8,
        spaceAfter=3,
        keepWithNext=True
    )
    
    body_style = ParagraphStyle(
        'DocBody',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=12.5,
        textColor=body_color,
        spaceAfter=5
    )

    bullet_style = ParagraphStyle(
        'DocBullet',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=12.5,
        textColor=body_color,
        leftIndent=14,
        spaceAfter=3
    )

    code_style = ParagraphStyle(
        'DocCode',
        parent=styles['Normal'],
        fontName='Courier',
        fontSize=7.5,
        leading=9.5,
        textColor=colors.HexColor("#1A2B20"),
        leftIndent=10,
        rightIndent=10,
        spaceBefore=4,
        spaceAfter=6
    )

    table_cell_style = ParagraphStyle(
        'TableCell',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8,
        leading=10.5,
        textColor=body_color
    )

    table_hdr_style = ParagraphStyle(
        'TableHdr',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8.5,
        leading=11,
        textColor=colors.white,
        alignment=1
    )

    story = []
    
    # Title Block
    story.append(Paragraph(title_main, title_style))
    story.append(Paragraph(subtitle_text.replace('\n', '<br/>'), subtitle_style))
    
    with open(md_path, 'r', encoding='utf-8') as f:
        lines = f.readlines()
        
    in_code = False
    code_lines = []
    in_table = False
    table_lines = []
    
    for line in lines:
        raw = line.rstrip('\r\n')
        
        # Code blocks
        if raw.startswith('```'):
            if in_code:
                in_code = False
                code_text = '\n'.join(code_lines)
                code_lines = []
                p_code = Preformatted(code_text, code_style)
                story.append(p_code)
            else:
                in_code = True
                code_lines = []
            continue
            
        if in_code:
            code_lines.append(raw)
            continue
            
        # Tables
        if raw.startswith('|') and '|' in raw[1:]:
            in_table = True
            table_lines.append(raw)
            continue
        elif in_table:
            in_table = False
            t_obj = build_reportlab_table(table_lines, table_hdr_style, table_cell_style, doc.width)
            if t_obj:
                story.append(t_obj)
                story.append(Spacer(1, 6))
            table_lines = []
            
        if not raw.strip():
            continue
            
        # Heading 1
        if raw.startswith('# '):
            continue # Already in title block
        elif raw.startswith('## '):
            text = format_inline_html(raw[3:].strip())
            story.append(Paragraph(text, h1_style))
        elif raw.startswith('### '):
            text = format_inline_html(raw[4:].strip())
            story.append(Paragraph(text, h2_style))
        elif raw.startswith('#### '):
            text = format_inline_html(raw[5:].strip())
            story.append(Paragraph(text, h3_style))
        elif raw.startswith('- ') or raw.startswith('* '):
            text = "&bull; " + format_inline_html(raw[2:].strip())
            story.append(Paragraph(text, bullet_style))
        elif re.match(r'^\d+\.\s+', raw):
            num = re.match(r'^\d+\.', raw).group(0)
            text = f"<b>{num}</b> " + format_inline_html(re.sub(r'^\d+\.\s+', '', raw).strip())
            story.append(Paragraph(text, bullet_style))
        else:
            text = format_inline_html(raw.strip())
            story.append(Paragraph(text, body_style))

    if in_table:
        t_obj = build_reportlab_table(table_lines, table_hdr_style, table_cell_style, doc.width)
        if t_obj:
            story.append(t_obj)

    doc.build(story, canvasmaker=NumberedCanvas)
    print(f"Successfully generated PDF: {pdf_path}")

def format_inline_html(text):
    # Escape ampersands that aren't entities
    text = re.sub(r'&(?!(?:amp|lt|gt|quot|apos|bull);)', '&amp;', text)
    # Convert bold **text** to <b>text</b>
    text = re.sub(r'\*\*(.*?)\*\*', r'<b>\1</b>', text)
    # Convert italic *text* to <i>text</i>
    text = re.sub(r'\*(.*?)\*', r'<i>\1</i>', text)
    # Convert `code` to <font name="Courier" color="#B22222">code</font>
    text = re.sub(r'`(.*?)`', r'<font name="Courier" color="#9C2A2A">\1</font>', text)
    return text

def build_reportlab_table(table_lines, hdr_style, cell_style, available_width):
    if len(table_lines) < 2:
        return None
        
    headers = [c.strip() for c in table_lines[0].strip('|').split('|')]
    data_rows = []
    for line in table_lines[2:]:
        cols = [c.strip() for c in line.strip('|').split('|')]
        if len(cols) < len(headers):
            cols.extend([''] * (len(headers) - len(cols)))
        data_rows.append(cols[:len(headers)])

    num_cols = len(headers)
    col_width = available_width / num_cols

    table_data = []
    # Header
    table_data.append([Paragraph(format_inline_html(h), hdr_style) for h in headers])
    # Body
    for row in data_rows:
        table_data.append([Paragraph(format_inline_html(c), cell_style) for c in row])

    t = Table(table_data, colWidths=[col_width] * num_cols)
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor("#1B4A35")),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ('LEFTPADDING', (0, 0), (-1, -1), 4),
        ('RIGHTPADDING', (0, 0), (-1, -1), 4),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor("#F6FAF7")]),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor("#D2E0D7")),
    ]))
    return t

if __name__ == '__main__':
    base_dir = r"c:\Users\admin\circularos\docs"
    
    synopsis_md = os.path.join(base_dir, "BE_Project_Synopsis_Circular_OS.md")
    synopsis_pdf = os.path.join(base_dir, "BE_Project_Synopsis_Circular_OS.pdf")
    
    srs_md = os.path.join(base_dir, "SRS_Circular_OS.md")
    srs_pdf = os.path.join(base_dir, "SRS_Circular_OS.pdf")
    
    build_pdf(
        synopsis_md,
        synopsis_pdf,
        "BE PROJECT SYNOPSIS",
        "Circular OS – AI-Powered E-Waste Management and Circularity Platform\nCandidates: Ritika Oswal | Aarya Dharmadhikari\nDepartment of Information Technology, SPPU"
    )
    
    build_pdf(
        srs_md,
        srs_pdf,
        "SOFTWARE REQUIREMENTS SPECIFICATION (SRS)",
        "Circular OS – AI-Powered E-Waste Management and Circularity Platform\nDocument ID: SRS-CIRCULAROS-2026-V1.0\nCandidates: Ritika Oswal | Aarya Dharmadhikari\nDepartment of Information Technology, SPPU"
    )
