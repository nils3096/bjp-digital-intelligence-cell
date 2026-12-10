"""Insert AI use / credits section into the Downloads project plan without rewriting the rest."""
from __future__ import annotations

import shutil
from copy import deepcopy
from pathlib import Path

from docx import Document
from docx.oxml.ns import qn
from docx.text.paragraph import Paragraph

SRC = Path(r"C:\Users\niles\Downloads\State-Political-Desk-ProjectPlan.docx")
REPO = Path(r"e:\ws\docs\project\State-Political-Desk-ProjectPlan.docx")


def clone_empty_p(style_source: Paragraph) -> Paragraph:
    el = deepcopy(style_source._element)
    for child in list(el):
        if child.tag != qn("w:pPr"):
            el.remove(child)
    return Paragraph(el, style_source._parent)


def fill_p(style_source: Paragraph, text: str):
    p = clone_empty_p(style_source)
    p.add_run(text)
    return p._element


def fill_row(tr, values: list[str]) -> None:
    tcs = tr.findall(qn("w:tc"))
    for tc, value in zip(tcs, values):
        texts = list(tc.iter(qn("w:t")))
        if texts:
            texts[0].text = value
            for extra in texts[1:]:
                extra.text = ""


def make_table(template, rows: list[list[str]]):
    tbl = deepcopy(template._tbl)
    for tr in list(tbl.findall(qn("w:tr"))):
        tbl.remove(tr)
    header_src = template.rows[0]._tr
    body_src = template.rows[1]._tr if len(template.rows) > 1 else header_src
    needed = len(rows[0])
    for i, row in enumerate(rows):
        src = header_src if i == 0 else body_src
        tr = deepcopy(src)
        tcs = tr.findall(qn("w:tc"))
        while len(tcs) > needed:
            tr.remove(tcs[-1])
            tcs = tr.findall(qn("w:tc"))
        while len(tcs) < needed:
            tr.append(deepcopy(tcs[-1]))
            tcs = tr.findall(qn("w:tc"))
        fill_row(tr, row)
        tbl.append(tr)
    return tbl


def main() -> None:
    doc = Document(str(SRC))
    h1 = h2 = normal = bullet = None
    deliverables = None
    for p in doc.paragraphs:
        t = p.text.strip()
        if t == "Deliverables":
            deliverables = p
        if t == "Overview":
            h1 = p
        if t == "Access and roles module":
            h2 = p
        if t.startswith("The State Political Desk is a party"):
            normal = p
        if p.style and p.style.name == "List Paragraph" and bullet is None:
            bullet = p
    integrations_body = None
    for p in doc.paragraphs:
        if p.text.startswith("Websites, broadcast metadata"):
            integrations_body = p
            break
    if not all([deliverables, h1, h2, normal, bullet, integrations_body]):
        raise SystemExit("Could not find anchor styles")

    # Drop a previous insert of this section (including reversed leftover).
    start = integrations_body._element
    end = deliverables._element
    node = start.getnext()
    while node is not None and node is not end:
        nxt = node.getnext()
        node.getparent().remove(node)
        node = nxt

    three_col = next(t for t in doc.tables if len(t.columns) >= 3 and t.rows[0].cells[0].text.strip() in ("#", "From", "Stage", "Risk"))

    where_rows = [
        ["Where in the application", "How AI is used", "Must not"],
        [
            "Desk assistant (home and any section)",
            "Answer a question from retrieved, in-scope evidence. Show citations. Label as draft explanation.",
            "Invent facts, quotes, vote share, or a party position. Answer outside the user’s grant or geography.",
        ],
        [
            "Drafts — wording assist",
            "Propose editable text for a chosen action class (post, statement, internal brief, correction) from selected evidence.",
            "Auto-approve, auto-post, or promote generated text to “recorded stand.”",
        ],
        [
            "Morning brief / trends narration",
            "Plain-language description of numbers the charts already computed. Must repeat window, place, and method.",
            "Change the counts. Hide thin-evidence. Invent a trend that the aggregates do not show.",
        ],
        [
            "Translation (MR / HI / EN)",
            "Translate a brief or excerpt. Mark as machine translation. One-click back to original for raw-clearance roles.",
            "Silently replace the original as if it were human-approved copy.",
        ],
        [
            "Not used",
            "Topic counts, watch rules, grants, MCC, MFA approve, ingest allowlists stay deterministic code.",
            "Do not put these decisions on the model.",
        ],
    ]

    option_rows = [
        ["Option", "How it works", "Verdict"],
        [
            "A. Login with a ChatGPT account",
            "Each officer signs into chatgpt.com (or ChatGPT OAuth). Evidence and drafts would leave the desk into a personal chat history. We cannot run our prompt templates, citation filter, or faithfulness check. Org cannot cap spend or revoke a leaver’s access inside the desk.",
            "Do not use. Breaks grants, audit, and data control. Wrong product for a party desk.",
        ],
        [
            "B. User pastes their own OpenAI API key",
            "Key in the browser or a user settings field. Spend hits their personal OpenAI bill. Keys leak (already a named risk). No shared tenant cap. Quality and models differ per person.",
            "Do not use for production. Optional later only for a lab/admin debug flag, never for evidence.",
        ],
        [
            "C. We pay the model vendor; the tenant pays us (metered credits)",
            "Desk backend holds one Azure OpenAI / OpenAI / Vertex key in a vault. Every AI call is server-side after grant + retrieval. Tenant (state media cell) buys a credit pack from us. Admins set per-user or per-role monthly caps. Each assistant ask, draft-assist, or translation spends credits. At zero credits, AI controls disable with a clear message; the rest of the desk still works.",
            "Recommended. Matches SSO, MFA, audit, and “keys never in the browser.”",
        ],
        [
            "D. Large tenant brings its own Azure OpenAI (later)",
            "Same as C, but the API key is the customer’s Azure resource. Still called only from our server with our templates and validator. Not a ChatGPT login.",
            "Optional for a second tenant that must keep spend on their cloud bill. Still Not started.",
        ],
    ]

    elements = [
        fill_p(h1, "AI use, credits, and commercial model"),
        fill_p(
            normal,
            "Status: Not started. Live model calls are Stage 4. Credit ledger and caps need Stage 2 identity. "
            "This section decides how AI is used in the desk, where it appears, and how we charge and limit it.",
        ),
        fill_p(h2, "Where AI is used"),
        fill_p(
            normal,
            "AI is a drafting and explanation assistant over admitted evidence. Counts, watch rules, and approvals are not model output. "
            "The model never posts, never approves, and never becomes the recorded stand.",
        ),
        make_table(three_col, where_rows),
        fill_p(h2, "How a call runs (production)"),
        fill_p(bullet, "Check the signed-in person, desk, action, and geography — same as any other screen."),
        fill_p(bullet, "Retrieve only admitted evidence ids in that scope (search index). No prompt without retrieved items."),
        fill_p(bullet, "Build a fixed template (summarize, draft class, translate). Product/legal own the template version."),
        fill_p(bullet, "Call the model on the server. API keys stay in a vault. Nothing is sent from the browser to ChatGPT."),
        fill_p(bullet, "Faithfulness check: every claim must map to a citation. Failures return to the author, not to the queue."),
        fill_p(bullet, "Show the result as draft text. A human still edits, submits, and (for media cell) MFA-approves."),
        fill_p(bullet, "Write an audit line: actor, desk, IST time, template id, model id, evidence ids, credits spent, validator result."),
        fill_p(h2, "Restricting use with credits"),
        fill_p(
            normal,
            "Credits are an application quota, not a ChatGPT plan. They sit on the tenant and on each user after SSO.",
        ),
        fill_p(bullet, "Tenant pool: state media cell buys a monthly pack (for example N assistant asks + draft-assists)."),
        fill_p(bullet, "Per-user or per-role cap inside that pool (spokesperson vs observer vs city lead). Admin can top up or freeze a person."),
        fill_p(bullet, "Spend events: assistant question, draft wording assist, machine translation. Opening Brief, Trends, or Archive does not spend credits."),
        fill_p(bullet, "At cap: AI buttons disable. Message: “AI credits exhausted for this period — deterministic desk features remain available.”"),
        fill_p(bullet, "Near cap (for example 10% left): banner for that user. Admins see remaining pool on Controls."),
        fill_p(bullet, "Unused deterministic features (charts, cases, watch list, draft edit without assist) stay free of AI credits."),
        fill_p(h2, "Payment options — which to choose"),
        make_table(three_col, option_rows),
        fill_p(h2, "Decision"),
        fill_p(
            normal,
            "Best option is C: we contract Azure OpenAI (or equivalent) in the backend; officers sign in only to the desk (customer SSO); "
            "the organisation pays us for a credit pack; we meter and cut off AI when credits run out. "
            "Do not ask users to log in with a ChatGPT account. That would send party evidence into personal chats, skip our validator, "
            "and make spend and leavers impossible to control.",
        ),
        fill_p(
            normal,
            "ChatGPT the consumer product is not the integration. The integration is a server-side model API behind our BFF, "
            "with credits as a product feature. Status of this whole section: Not started.",
        ),
    ]

    cursor = integrations_body._element
    for el in elements:
        cursor.addnext(el)
        cursor = el

    doc.save(str(SRC))
    REPO.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(SRC, REPO)
    print("updated", SRC)
    print("copied", REPO)


if __name__ == "__main__":
    main()
