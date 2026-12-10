"""Patch the real Downloads project plan in place (keep Word theme, headers, image)."""
from __future__ import annotations

import shutil
from copy import deepcopy
from pathlib import Path

from docx import Document
from docx.oxml.ns import qn
from docx.text.paragraph import Paragraph

SRC = Path(r"C:\Users\niles\Downloads\State-Political-Desk-ProjectPlan.docx")
REPO = Path(r"e:\ws\docs\project\State-Political-Desk-ProjectPlan.docx")

UI_BODY = (
    "White application bar with a 3px saffron top edge (no navy utility strip); "
    "lotus mark in a circular saffron badge; desk title and subtitle; IST clock under the title, next to the mark; "
    "two-row header (brand, View as, Language, Login on row 1; ten equal-width tabs on row 2 — labels must not crop); "
    "full-bleed navy breaking ticker; "
    "Morning brief intro: one official lotus fades in (small → grow → hold → dissolve) then home workspace; "
    "home: hero slideshow, desk assistant, latest-news column; "
    "content cards with a 4px saffron top edge and 3D shadow; locale-aware formatting. "
    "Nav: 10 core sections (Brief, Trends, Sentiment, Archive, Figures, Watch, Drafts, Voice, Controls, Guide). "
    "Personal workspace (My speeches / My decisions / Today’s recommendations) is Stage 2 after SSO — not in the Stage 1 top nav. "
    "Login methods (Stage 1 UI): email and password, create account, mobile OTP (+91), Google, Microsoft, Apple, passkey; production SSO in Stage 2. "
    "Design rules: proof first, no generic “AI product” copy. Reference: `03-ui-design-approach.md`."
)

UI_ITEMS = [
    "White bar, saffron top edge, lotus mark (no navy util strip)",
    "IST clock under brand, next to the lotus",
    "Two-row header; ten tabs fully visible, no crop",
    "Full-bleed navy breaking ticker",
    "Lotus fade-in intro (grow → hold → dissolve to home)",
    "Home: hero slideshow, desk assistant, latest news",
    "Saffron-top cards with 3D shadow",
    "Login / register: email, OTP, Google, Microsoft, Apple, passkey",
    "Remove NWCT / warehouse-demo footer from desk pages",
    "EN / HI / MR and View as (role) on the application bar",
]


def set_paragraph_text(paragraph, text: str) -> None:
    runs = paragraph.runs
    if runs:
        runs[0].text = text
        for run in runs[1:]:
            run.text = ""
    else:
        paragraph.add_run(text)


def insert_paragraph_after(paragraph, text: str, style_source: Paragraph) -> Paragraph:
    new_p = deepcopy(style_source._element)
    for child in list(new_p):
        if child.tag != qn("w:pPr"):
            new_p.remove(child)
    paragraph._element.addnext(new_p)
    new_para = Paragraph(new_p, paragraph._parent)
    new_para.add_run(text)
    return new_para


def fill_row(tr, values: list[str]) -> None:
    tcs = tr.findall(qn("w:tc"))
    for tc, value in zip(tcs, values):
        texts = list(tc.iter(qn("w:t")))
        if texts:
            texts[0].text = value
            for extra in texts[1:]:
                extra.text = ""
        else:
            p = tc.find(qn("w:p"))
            r = p.find(qn("w:r")) if p is not None else None
            t = r.find(qn("w:t")) if r is not None else None
            if t is not None:
                t.text = value


def insert_table_after(paragraph, rows: list[list[str]], template):
    tbl = deepcopy(template._tbl)
    for tr in list(tbl.findall(qn("w:tr"))):
        tbl.remove(tr)
    header_src = template.rows[0]._tr
    body_src = template.rows[1]._tr if len(template.rows) > 1 else header_src
    for i, row in enumerate(rows):
        tr = deepcopy(header_src if i == 0 else body_src)
        fill_row(tr, row)
        tbl.append(tr)
    paragraph._element.addnext(tbl)
    return tbl


def main() -> None:
    doc = Document(str(SRC))
    ui_heading = None
    ui_para = None
    stage_para = None
    for p in doc.paragraphs:
        if p.text.strip() == "UI and experience module":
            ui_heading = p
        if p.text.startswith("Breaking ticker, hero slideshow"):
            ui_para = p
        if p.text.strip().startswith("Stage 1 — the browser pilot"):
            stage_para = p
    if ui_para is None or ui_heading is None:
        raise SystemExit("UI paragraph not found")

    set_paragraph_text(ui_para, UI_BODY)
    if stage_para is not None:
        set_paragraph_text(stage_para, "Stage 1 — the browser pilot. Status: Not started.")

    sched = doc.tables[4]
    if sched.rows[1].cells[0].text.startswith("1 —"):
        sched.rows[1].cells[1].text = "3 weeks — Not started"

    status_heading = insert_paragraph_after(ui_para, "UI work status (all items Not started)", ui_heading)
    rows = [["UI item", "Status"]] + [[item, "Not started"] for item in UI_ITEMS]
    insert_table_after(status_heading, rows, doc.tables[0])

    doc.save(str(SRC))
    REPO.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(SRC, REPO)
    print("patched", SRC)
    print("copied", REPO)


if __name__ == "__main__":
    main()
