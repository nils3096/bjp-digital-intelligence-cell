"""Convert project Markdown files to .docx (stdlib only — no python-docx)."""
from __future__ import annotations

import re
import sys
import zipfile
from pathlib import Path
from xml.sax.saxutils import escape

NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"

CONTENT_TYPES = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>
"""

RELS = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>
"""

DOC_RELS = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>
"""

STYLES = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:style w:type="paragraph" w:styleId="Title" w:default="0">
    <w:name w:val="Title"/>
    <w:pPr><w:spacing w:after="240"/></w:pPr>
    <w:rPr><w:b/><w:sz w:val="48"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading1">
    <w:name w:val="heading 1"/>
    <w:pPr><w:spacing w:before="360" w:after="120"/></w:pPr>
    <w:rPr><w:b/><w:sz w:val="32"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading2">
    <w:name w:val="heading 2"/>
    <w:pPr><w:spacing w:before="240" w:after="80"/></w:pPr>
    <w:rPr><w:b/><w:sz w:val="26"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading3">
    <w:name w:val="heading 3"/>
    <w:pPr><w:spacing w:before="180" w:after="60"/></w:pPr>
    <w:rPr><w:b/><w:sz w:val="24"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Normal" w:default="1">
    <w:name w:val="Normal"/>
    <w:pPr><w:spacing w:after="120"/></w:pPr>
    <w:rPr><w:sz w:val="22"/></w:rPr>
  </w:style>
</w:styles>
"""

INLINE_BOLD = re.compile(r"\*\*([^*]+)\*\*")
INLINE_CODE = re.compile(r"`([^`]+)`")


def runs_inline(text: str) -> str:
    parts: list[tuple[str, bool, bool]] = []
    pos = 0
    for m in re.finditer(r"(\*\*[^*]+\*\*|`[^`]+`)", text):
        if m.start() > pos:
            parts.append((text[pos : m.start()], False, False))
        chunk = m.group(0)
        if chunk.startswith("**"):
            parts.append((chunk[2:-2], True, False))
        else:
            parts.append((chunk[1:-1], False, True))
        pos = m.end()
    if pos < len(text):
        parts.append((text[pos:], False, False))
    if not parts:
        parts.append((text, False, False))
    out = []
    for txt, bold, mono in parts:
        t = escape(txt)
        rpr = "<w:rPr>"
        if bold:
            rpr += "<w:b/>"
        if mono:
            rpr += '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/><w:sz w:val="20"/>'
        rpr += "</w:rPr>"
        out.append(f"<w:r>{rpr}<w:t xml:space=\"preserve\">{t}</w:t></w:r>")
    return "".join(out)


def para(text: str, style: str = "Normal") -> str:
    if not text.strip():
        return f'<w:p><w:pPr><w:pStyle w:val="{style}"/></w:pPr></w:p>'
    return f'<w:p><w:pPr><w:pStyle w:val="{style}"/></w:pPr>{runs_inline(text)}</w:p>'


def bullet(text: str) -> str:
    return (
        f'<w:p><w:pPr><w:ind w:left="360"/></w:pPr>'
        f'<w:r><w:t xml:space="preserve">{escape("•  ")}{escape(strip_md_inline(text))}</w:t></w:r></w:p>'
    )


def strip_md_inline(text: str) -> str:
    return INLINE_CODE.sub(r"\1", INLINE_BOLD.sub(r"\1", text))


def table(rows: list[list[str]]) -> str:
    cells_xml = []
    for i, row in enumerate(rows):
        tds = []
        for cell in row:
            weight = "<w:b/>" if i == 0 else ""
            cell_plain = strip_md_inline(cell.strip())
            tds.append(
                "<w:tc><w:tcPr><w:tcW w:w=\"2400\" w:type=\"dxa\"/></w:tcPr>"
                f"<w:p><w:r><w:rPr>{weight}</w:rPr><w:t xml:space=\"preserve\">{escape(cell_plain)}</w:t></w:r></w:p></w:tc>"
            )
        cells_xml.append("<w:tr>" + "".join(tds) + "</w:tr>")
    return (
        '<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/>'
        '<w:tblBorders>'
        '<w:top w:val="single" w:sz="4" w:color="BBBBBB"/>'
        '<w:left w:val="single" w:sz="4" w:color="BBBBBB"/>'
        '<w:bottom w:val="single" w:sz="4" w:color="BBBBBB"/>'
        '<w:right w:val="single" w:sz="4" w:color="BBBBBB"/>'
        '<w:insideH w:val="single" w:sz="4" w:color="BBBBBB"/>'
        '<w:insideV w:val="single" w:sz="4" w:color="BBBBBB"/>'
        "</w:tblBorders></w:tblPr>"
        + "".join(cells_xml)
        + "</w:tbl>"
    )


def is_table_sep(line: str) -> bool:
    s = line.strip()
    if not s.startswith("|"):
        return False
    return bool(re.match(r"^\|[\s\-:|]+\|$", s))


def split_table_row(line: str) -> list[str]:
    parts = [c.strip() for c in line.strip().strip("|").split("|")]
    return parts


def md_to_body(md: str) -> str:
    lines = md.replace("\r\n", "\n").split("\n")
    blocks: list[str] = []
    i = 0
    while i < len(lines):
        line = lines[i]
        stripped = line.strip()

        if not stripped:
            i += 1
            continue
        if stripped == "---":
            i += 1
            continue
        if stripped.startswith("# ") and not stripped.startswith("## "):
            blocks.append(para(stripped[2:].strip(), "Title"))
            i += 1
            continue
        if stripped.startswith("## "):
            blocks.append(para(stripped[3:].strip(), "Heading1"))
            i += 1
            continue
        if stripped.startswith("### "):
            blocks.append(para(stripped[4:].strip(), "Heading2"))
            i += 1
            continue
        if stripped.startswith("|") and i + 1 < len(lines) and is_table_sep(lines[i + 1]):
            rows = [split_table_row(line)]
            i += 2
            while i < len(lines) and lines[i].strip().startswith("|"):
                rows.append(split_table_row(lines[i]))
                i += 1
            blocks.append(table(rows))
            continue
        if stripped.startswith("- ") or stripped.startswith("* "):
            blocks.append(bullet(stripped[2:].strip()))
            i += 1
            continue
        if re.match(r"^\d+\.\s", stripped):
            num, rest = stripped.split(".", 1)
            blocks.append(bullet(f"{num.strip()}. {rest.strip()}"))
            i += 1
            continue

        para_lines = [stripped]
        i += 1
        while i < len(lines) and lines[i].strip() and not lines[i].strip().startswith(("#", "-", "*", "|")) and lines[i].strip() != "---":
            if re.match(r"^\d+\.\s", lines[i].strip()):
                break
            para_lines.append(lines[i].strip())
            i += 1
        blocks.append(para(" ".join(para_lines)))
    return "".join(blocks)


def write_docx(md_path: Path, docx_path: Path) -> None:
    md = md_path.read_text(encoding="utf-8")
    title = md_path.stem.replace("-", " ")
    body = md_to_body(md)
    core = f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties"
 xmlns:dc="http://purl.org/dc/elements/1.1/">
  <dc:title>{escape(title)}</dc:title>
  <dc:creator>BJP Digital Intelligence Cell</dc:creator>
</cp:coreProperties>
"""
    app = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">
  <Application>md_to_docx</Application>
</Properties>
"""
    document = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        f'<w:document xmlns:w="{NS}"><w:body>{body}<w:sectPr/></w:body></w:document>'
    )
    docx_path.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(docx_path, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("[Content_Types].xml", CONTENT_TYPES)
        z.writestr("_rels/.rels", RELS)
        z.writestr("word/_rels/document.xml.rels", DOC_RELS)
        z.writestr("word/document.xml", document)
        z.writestr("word/styles.xml", STYLES)
        z.writestr("docProps/core.xml", core)
        z.writestr("docProps/app.xml", app)


def main(argv: list[str]) -> int:
    root = Path(__file__).resolve().parents[1] / "docs" / "project"
    defaults = [
        "03-ui-design-approach.md",
        "08-delivery-standards.md",
        "jira-backlog.md",
        "progressive-client-demos.md",
    ]
    paths = [Path(a) for a in argv[1:]] if len(argv) > 1 else [root / n for n in defaults]
    for md_path in paths:
        if not md_path.is_file():
            print(f"skip (missing): {md_path}", file=sys.stderr)
            continue
        out = md_path.with_suffix(".docx")
        write_docx(md_path, out)
        print(out)
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))