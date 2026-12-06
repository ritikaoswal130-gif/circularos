import os
import re
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import parse_xml, OxmlElement
from docx.oxml.ns import nsdecls, qn

def set_cell_background(cell, fill_hex):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
    tcPr.append(shd)

def set_cell_margins(cell, top=100, bottom=100, left=150, right=150):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = parse_xml(f'<w:tcMar {nsdecls("w")}><w:top w:w="{top}" w:type="dxa"/><w:bottom w:w="{bottom}" w:type="dxa"/><w:left w:w="{left}" w:type="dxa"/><w:right w:w="{right}" w:type="dxa"/></w:tcMar>')
    tcPr.append(tcMar)

def create_styled_document():
    doc = docx.Document()
    
    # Page setup - Standard A4 with 1 inch margins
    for section in doc.sections:
        section.page_width = Inches(8.27)  # A4 width
        section.page_height = Inches(11.69) # A4 height
        section.top_margin = Inches(1.0)
        section.bottom_margin = Inches(1.0)
        section.left_margin = Inches(1.0)
        section.right_margin = Inches(1.0)
        
    return doc

def parse_markdown_to_docx(md_path, docx_path, title_text, doc_subtitle):
    doc = create_styled_document()
    
    # Add Title Header Block
    title_p = doc.add_paragraph()
    title_p.paragraph_format.space_before = Pt(0)
    title_p.paragraph_format.space_after = Pt(4)
    title_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run_title = title_p.add_run(title_text)
    run_title.font.name = 'Arial'
    run_title.font.size = Pt(20)
    run_title.font.bold = True
    run_title.font.color.rgb = RGBColor(27, 74, 53) # Deep forest green
    
    sub_p = doc.add_paragraph()
    sub_p.paragraph_format.space_after = Pt(18)
    sub_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run_sub = sub_p.add_run(doc_subtitle)
    run_sub.font.name = 'Arial'
    run_sub.font.size = Pt(12)
    run_sub.font.italic = True
    run_sub.font.color.rgb = RGBColor(80, 95, 85)

    with open(md_path, 'r', encoding='utf-8') as f:
        lines = f.readlines()
        
    in_code_block = False
    code_lines = []
    in_table = False
    table_lines = []
    
    i = 0
    while i < len(lines):
        line = lines[i].rstrip('\r\n')
        
        # Code block handling
        if line.startswith('```'):
            if in_code_block:
                # End of code block
                in_code_block = False
                code_text = '\n'.join(code_lines)
                code_lines = []
                p = doc.add_paragraph()
                p.paragraph_format.left_indent = Inches(0.2)
                p.paragraph_format.space_before = Pt(4)
                p.paragraph_format.space_after = Pt(6)
                r = p.add_run(code_text)
                r.font.name = 'Consolas'
                r.font.size = Pt(8.5)
                r.font.color.rgb = RGBColor(30, 45, 35)
            else:
                in_code_block = True
                code_lines = []
            i += 1
            continue
            
        if in_code_block:
            code_lines.append(line)
            i += 1
            continue

        # Table handling
        if line.startswith('|') and '|' in line[1:]:
            in_table = True
            table_lines.append(line)
            i += 1
            continue
        elif in_table:
            # End of table, process it
            in_table = False
            process_markdown_table(doc, table_lines)
            table_lines = []
            # do not continue, process current line below
            
        if not line.strip():
            i += 1
            continue

        # Headings
        if line.startswith('# '):
            # Skip top markdown h1 if already in title
            i += 1
            continue
        elif line.startswith('## '):
            text = line[3:].strip()
            h = doc.add_paragraph()
            h.paragraph_format.space_before = Pt(14)
            h.paragraph_format.space_after = Pt(4)
            h.paragraph_format.keep_with_next = True
            run = h.add_run(text)
            run.font.name = 'Arial'
            run.font.size = Pt(14)
            run.font.bold = True
            run.font.color.rgb = RGBColor(27, 74, 53)
        elif line.startswith('### '):
            text = line[4:].strip()
            h = doc.add_paragraph()
            h.paragraph_format.space_before = Pt(10)
            h.paragraph_format.space_after = Pt(3)
            h.paragraph_format.keep_with_next = True
            run = h.add_run(text)
            run.font.name = 'Arial'
            run.font.size = Pt(11.5)
            run.font.bold = True
            run.font.color.rgb = RGBColor(39, 118, 83)
        elif line.startswith('#### '):
            text = line[5:].strip()
            h = doc.add_paragraph()
            h.paragraph_format.space_before = Pt(8)
            h.paragraph_format.space_after = Pt(2)
            h.paragraph_format.keep_with_next = True
            run = h.add_run(text)
            run.font.name = 'Arial'
            run.font.size = Pt(10.5)
            run.font.bold = True
            run.font.italic = True
            run.font.color.rgb = RGBColor(50, 70, 60)
        elif line.startswith('- ') or line.startswith('* '):
            text = line[2:].strip()
            p = doc.add_paragraph(style='List Bullet')
            p.paragraph_format.space_before = Pt(1)
            p.paragraph_format.space_after = Pt(2)
            add_formatted_runs(p, text)
        elif re.match(r'^\d+\.\s+', line):
            text = re.sub(r'^\d+\.\s+', '', line).strip()
            p = doc.add_paragraph(style='List Number')
            p.paragraph_format.space_before = Pt(1)
            p.paragraph_format.space_after = Pt(2)
            add_formatted_runs(p, text)
        else:
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(2)
            p.paragraph_format.space_after = Pt(5)
            p.paragraph_format.line_spacing = 1.15
            add_formatted_runs(p, line)
            
        i += 1
        
    if in_table:
        process_markdown_table(doc, table_lines)

    doc.save(docx_path)
    print(f"Successfully generated DOCX: {docx_path}")

def add_formatted_runs(paragraph, text):
    # Regex splitting on bold/italic markers
    tokens = re.split(r'(\*\*.*?\*\*|\*.*?\*|`.*?`)', text)
    for token in tokens:
        if not token:
            continue
        if token.startswith('**') and token.endswith('**'):
            r = paragraph.add_run(token[2:-2])
            r.font.bold = True
            r.font.name = 'Arial'
            r.font.size = Pt(10)
        elif token.startswith('*') and token.endswith('*'):
            r = paragraph.add_run(token[1:-1])
            r.font.italic = True
            r.font.name = 'Arial'
            r.font.size = Pt(10)
        elif token.startswith('`') and token.endswith('`'):
            r = paragraph.add_run(token[1:-1])
            r.font.name = 'Consolas'
            r.font.size = Pt(9)
            r.font.color.rgb = RGBColor(180, 40, 40)
        else:
            r = paragraph.add_run(token)
            r.font.name = 'Arial'
            r.font.size = Pt(10)
            r.font.color.rgb = RGBColor(30, 35, 30)

def process_markdown_table(doc, table_lines):
    if len(table_lines) < 2:
        return
        
    headers = [c.strip() for c in table_lines[0].strip('|').split('|')]
    # skip divider line (line 1)
    data_rows = []
    for line in table_lines[2:]:
        cols = [c.strip() for c in line.strip('|').split('|')]
        # Pad columns if necessary
        if len(cols) < len(headers):
            cols.extend([''] * (len(headers) - len(cols)))
        data_rows.append(cols[:len(headers)])

    num_rows = 1 + len(data_rows)
    num_cols = len(headers)
    table = doc.add_table(rows=num_rows, cols=num_cols)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = True
    
    # Header row formatting
    hdr_cells = table.rows[0].cells
    for col_idx, header_text in enumerate(headers):
        hdr_cells[col_idx].text = ''
        p = hdr_cells[col_idx].paragraphs[0]
        p.paragraph_format.space_before = Pt(3)
        p.paragraph_format.space_after = Pt(3)
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = p.add_run(header_text)
        r.font.bold = True
        r.font.name = 'Arial'
        r.font.size = Pt(9.5)
        r.font.color.rgb = RGBColor(255, 255, 255)
        set_cell_background(hdr_cells[col_idx], "1B4A35") # Dark emerald green
        set_cell_margins(hdr_cells[col_idx], top=80, bottom=80, left=120, right=120)

    # Data rows
    for row_idx, row_data in enumerate(data_rows):
        row_cells = table.rows[row_idx + 1].cells
        bg_hex = "F8FAF7" if row_idx % 2 == 1 else "FFFFFF"
        for col_idx, cell_value in enumerate(row_data):
            row_cells[col_idx].text = ''
            p = row_cells[col_idx].paragraphs[0]
            p.paragraph_format.space_before = Pt(2)
            p.paragraph_format.space_after = Pt(2)
            add_formatted_runs(p, cell_value)
            set_cell_background(row_cells[col_idx], bg_hex)
            set_cell_margins(row_cells[col_idx], top=60, bottom=60, left=100, right=100)

    # Add space after table
    sp = doc.add_paragraph()
    sp.paragraph_format.space_before = Pt(2)
    sp.paragraph_format.space_after = Pt(6)

if __name__ == '__main__':
    base_dir = r"c:\Users\admin\circularos\docs"
    synopsis_md = os.path.join(base_dir, "BE_Project_Synopsis_Circular_OS.md")
    synopsis_docx = os.path.join(base_dir, "BE_Project_Synopsis_Circular_OS.docx")
    
    srs_md = os.path.join(base_dir, "SRS_Circular_OS.md")
    srs_docx = os.path.join(base_dir, "SRS_Circular_OS.docx")
    
    parse_markdown_to_docx(
        synopsis_md,
        synopsis_docx,
        "BE PROJECT SYNOPSIS",
        "Circular OS – AI-Powered E-Waste Management and Circularity Platform\nRitika Oswal | Aarya Dharmadhikari\nDepartment of Information Technology, SPPU"
    )
    
    parse_markdown_to_docx(
        srs_md,
        srs_docx,
        "SOFTWARE REQUIREMENTS SPECIFICATION (SRS)",
        "Circular OS – AI-Powered E-Waste Management and Circularity Platform\nDocument ID: SRS-CIRCULAROS-2026-V1.0\nRitika Oswal | Aarya Dharmadhikari\nDepartment of Information Technology, SPPU"
    )
