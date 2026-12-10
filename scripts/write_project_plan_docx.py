"""Write State-Political-Desk-ProjectPlan.docx (stdlib only)."""
from __future__ import annotations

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
    <w:rPr><w:b/><w:sz w:val="48"/><w:color w:val="1A120C"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading1">
    <w:name w:val="heading 1"/>
    <w:pPr><w:spacing w:before="360" w:after="120"/></w:pPr>
    <w:rPr><w:b/><w:sz w:val="32"/><w:color w:val="8A3A18"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading2">
    <w:name w:val="heading 2"/>
    <w:pPr><w:spacing w:before="240" w:after="80"/></w:pPr>
    <w:rPr><w:b/><w:sz w:val="24"/><w:color w:val="5C2610"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Normal" w:default="1">
    <w:name w:val="Normal"/>
    <w:pPr><w:spacing w:after="120"/></w:pPr>
    <w:rPr><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr>
  </w:style>
</w:styles>
"""

CORE = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties"
 xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/"
 xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>State Political Desk — Implementation Plan</dc:title>
  <dc:subject>Internal web application (Maharashtra pilot) — UI Not started</dc:subject>
  <dc:creator>State Political Desk</dc:creator>
  <cp:lastModifiedBy>State Political Desk</cp:lastModifiedBy>
</cp:coreProperties>
"""

APP = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">
  <Application>State Political Desk</Application>
</Properties>
"""


def p(text: str, style: str = "Normal", bold: bool = False) -> str:
    t = escape(text)
    rpr = "<w:rPr><w:b/></w:rPr>" if bold else "<w:rPr/>"
    return (
        f'<w:p><w:pPr><w:pStyle w:val="{style}"/></w:pPr>'
        f"<w:r>{rpr}<w:t xml:space=\"preserve\">{t}</w:t></w:r></w:p>"
    )


def bullet(text: str) -> str:
    t = escape("•  " + text)
    return f'<w:p><w:pPr><w:ind w:left="360"/></w:pPr><w:r><w:t xml:space="preserve">{t}</w:t></w:r></w:p>'


def table(rows: list[list[str]]) -> str:
    cells_xml = []
    for i, row in enumerate(rows):
        tds = []
        for cell in row:
            weight = "<w:b/>" if i == 0 else ""
            tds.append(
                "<w:tc><w:tcPr><w:tcW w:w=\"3200\" w:type=\"dxa\"/></w:tcPr>"
                f"<w:p><w:r><w:rPr>{weight}</w:rPr><w:t xml:space=\"preserve\">{escape(cell)}</w:t></w:r></w:p></w:tc>"
            )
        cells_xml.append("<w:tr>" + "".join(tds) + "</w:tr>")
    return (
        '<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/>'
        '<w:tblBorders>'
        '<w:top w:val="single" w:sz="4" w:space="0" w:color="C4B8A8"/>'
        '<w:left w:val="single" w:sz="4" w:space="0" w:color="C4B8A8"/>'
        '<w:bottom w:val="single" w:sz="4" w:space="0" w:color="C4B8A8"/>'
        '<w:right w:val="single" w:sz="4" w:space="0" w:color="C4B8A8"/>'
        '<w:insideH w:val="single" w:sz="4" w:space="0" w:color="C4B8A8"/>'
        '<w:insideV w:val="single" w:sz="4" w:space="0" w:color="C4B8A8"/>'
        "</w:tblBorders></w:tblPr>"
        + "".join(cells_xml)
        + "</w:tbl>"
    )


SECTIONS: list[str] = []


def add(*parts: str) -> None:
    SECTIONS.extend(parts)


add(
    p("State Political Desk — Implementation Plan", "Title", True),
    p("Internal web application  ·  Maharashtra pilot  ·  UI specification  ·  3 December 2026  ·  All UI items: Not started"),
    p(
        "This document describes a logged-in web application for authorized desk staff. "
        "It is not a public website, not a campaign microsite, and not a news portal. "
        "There is no SEO, no anonymous browsing of briefs, and no pages meant for the general public."
    ),
)

add(
    p("1. Product identity", "Heading1"),
    table(
        [
            ["Field", "Value"],
            ["Product", "State Political Desk — Maharashtra pilot"],
            ["Form", "Internal web application (React SPA). Not a public website."],
            ["Access", "Stage 1: in-app role switcher (planned). Production: customer SSO + desk grants."],
            ["Runtime", "Browser app at the tenant URL after login; Vite/React SPA."],
            ["Schedule", "Stages 1–5 (~28 weeks). Stage 1 application shell: Not started."],
            ["Workstreams", "Front-end (desk UI), back-end (API, ingest, AI), security (SSO, MFA), data/legal (sources)."],
        ]
    ),
    p("What this is", "Heading2"),
    p(
        "The State Political Desk is a party GenAI operating platform as specified in the owner requirements PDF. "
        "Authorized staff use the application to see public conversation for a chosen place and time window, "
        "open linked evidence, separate what was observed from what is on record and what someone proposes to say, "
        "and obtain one human-approved next step stored inside the application."
    ),
    p("What this is not", "Heading2"),
    bullet("Not a public website or marketing landing page."),
    bullet("Does not post to social media, send messages, or publish on approval."),
    bullet("Does not read private messages, scrape unlicensed sources, or hold electoral rolls."),
    bullet("Does not predict vote share or represent a voter survey."),
    p(
        "The program still runs in stages 1–5. Stage 1 (browser application shell + fixture logic) is Not started. "
        "Stages 2–5 add server login and grants, public-source ingest, server-side AI with faithfulness checks, optional in-app/email digests, and hardening."
    ),
)

add(
    p("2. Application UI (specification — Not started)", "Heading1"),
    p(
        "This section is the UI specification for the Maharashtra desk application. "
        "It is not a public website. Every item below is Not started — do not treat a local demo as Stage 1 delivery."
    ),
    p("Shell", "Heading2"),
    bullet("White sticky application bar with a 3px saffron top edge. No navy utility strip."),
    bullet("Lotus tenant mark in a circular saffron badge; desk title and subtitle; IST clock under the title, next to the mark."),
    bullet("Two-row header: brand + View as + Language + Login on the first row; ten equal-width section tabs on the second row. Active tab saffron with gold underline. Labels must not crop."),
    bullet("Full-bleed navy breaking ticker under the bar — operational alerts, not homepage news."),
    bullet("Light grey application canvas. Content cards: white, 4px saffron top edge, 3D shadow."),
    bullet("Intro on Morning brief only: one official lotus mark fades in (small → grow → hold → dissolve) then the home workspace appears. Timed, full-screen, not a scatter of pieces, not scroll-driven."),
    p("Home workspace (after intro)", "Heading2"),
    bullet("Hero photo slideshow, desk assistant, and latest-news column."),
    bullet("Primary actions open application sections (Morning brief, Archive) — they are not “visit our website” links."),
    bullet("Morning brief chapter (stats, topic mix, recorded-case teaser, host-party tone) sits below once intro completes."),
    bullet("No warehouse-demo / NWCT footer on desk pages."),
    p("Login (application entry)", "Heading2"),
    bullet("Header Login control. After sign-in: name chip and Sign out."),
    bullet("Methods: email and password, create account, mobile OTP (+91), Google, Microsoft, Apple, passkey. Production uses customer SSO; this UI is the Stage 1 entry pattern."),
    p("Ten operational sections (nav — not 13)", "Heading2"),
    table(
        [
            ["#", "Nav", "Job in the application"],
            ["0", "Brief", "Same-day snapshot: volume, leading topic, case teaser, host-party tone"],
            ["1", "Trends", "Windowed topic volume and week comparison"],
            ["2", "Sentiment", "Stance distribution; party comparison; thin-evidence gate"],
            ["3", "Archive", "Dated case; five evidence blocks; source links"],
            ["4", "Figures", "People cards tied to archive sources"],
            ["5", "Watch", "Deterministic signals for human review"],
            ["6", "Drafts", "Create, edit, submit; MFA-style approve/return"],
            ["7", "Voice", "TTS brief; spoken approval and cross-desk voice refused"],
            ["8", "Controls", "MCC, stale feed, audit chain, PDF requirement traceability"],
            ["9", "Guide", "Operator walkthrough for stakeholders"],
        ]
    ),
    p(
        "Personal workspace (My speeches, My decisions, Today’s recommendations) is Stage 2, after SSO. "
        "It is not in the current top nav. Do not treat the product as a 13-item public sitemap."
    ),
    p("Copy and experience rules", "Heading2"),
    bullet("Application language: desk, brief, evidence, draft, approve — not “trusted space,” campaign slogans, or website CTAs."),
    bullet("Every fixture measurement is labeled sample, not a live measurement."),
    bullet("Proof first: charts and blocks carry geography, window, method, and citations."),
    p("UI work status", "Heading2"),
    table(
        [
            ["UI item", "Status"],
            ["White bar, saffron top edge, lotus mark (no navy util strip)", "Not started"],
            ["IST clock under brand, next to the lotus", "Not started"],
            ["Two-row header; ten tabs fully visible, no crop", "Not started"],
            ["Full-bleed navy breaking ticker", "Not started"],
            ["Lotus fade-in intro (grow → hold → dissolve to home)", "Not started"],
            ["Home: hero slideshow, desk assistant, latest news", "Not started"],
            ["Saffron-top cards with 3D shadow", "Not started"],
            ["Login / register: email, OTP, Google, Microsoft, Apple, passkey", "Not started"],
            ["Remove NWCT / warehouse-demo footer from desk pages", "Not started"],
            ["EN / HI / MR and View as (role) on the application bar", "Not started"],
        ]
    ),
)

add(
    p("3. Goals and scope", "Heading1"),
    bullet("Internal web application with ten operational sections; EN / HI / MR."),
    bullet("Role-based access by desk, geography, and wing pins (demo grants in `src/desk/pilot/grants.ts`; production IAM in Stage 2)."),
    bullet("Topic view with five blocks: sentiment, recorded stand, past positions, senior direction, opposition position (`pilot/topicBlocks.ts`)."),
    bullet("Thin-evidence rule: fewer than 30 deduplicated items → no headline percentage (`pilot/evidence.ts`)."),
    bullet("Six draft action classes; faithfulness check before queue (`pilot/faithfulness.ts`); demo second-factor on approve (code 123456); production MFA in Stage 2."),
    bullet("Model Code of Conduct flag: government desk locked; campaign drafts hidden from dual-hat government context."),
    bullet("Maharashtra regions and demo cities per PDF §13; three fixture themes until owner sends 15–25 approved names (`placeholderTenant.ts`, `pilot/maharashtra.ts`)."),
    bullet("National observer read-only; no observer approval."),
    bullet("Audit hash chain in session (`pilot/audit.ts`); production tamper-evident store in Stage 5. Retention targets: raw 90 days; briefs/approvals 2 years. Digest by 07:00 Asia/Kolkata; crossing alert within 60 minutes (production; demo status in Controls)."),
)

add(
    p("4. Application modules (planned)", "Heading1"),
    p("Access and roles", "Heading2"),
    p(
        "Every screen and, in production, every API checks person + desk + action + resource. "
        "Brief, raw, and internal scopes stay separate. Cross-desk draft access (URL or voice) must refuse without leaking title or snippet. "
        "Dual-hat users see the party desk and a locked government desk. Browser grant checks are Stage 1 (Not started); server enforcement is Stage 2."
    ),
    p("Evidence and topic", "Heading2"),
    p(
        "Ingest only owner-approved public news, broadcast pages, and public social posts (Stage 3). "
        "Pilot seeds synthetic observations with provenance, dedup groups, and an international-admission gate (`pilot/intl.ts`). "
        "AI may summarize with citations or propose draft wording; it must not invent quotes or become the recorded stand."
    ),
    p("Sentiment and geography", "Heading2"),
    p(
        "Hierarchy: India (labeled Maharashtra-only coverage) → state → region → city; constituency placeholders (2 Lok Sabha, 4 Assembly keys) in config. "
        "Comparable cuts for BJP / Party A / Party B with shared window and method; denominators visible."
    ),
    p("Drafts, approval, and compliance", "Heading2"),
    p(
        "Draft types: post/reply, campaign theme, public statement, internal brief, escalate, correct own statement. "
        "Flow: edit → faithfulness validation → queue “awaiting state media cell” → second-factor approve → ready for public use (stored in the application; nothing is posted). "
        "Editing an approved revision starts a new unapproved revision."
    ),
    p("Watch, digest, and operations", "Heading2"),
    p(
        "Deterministic rules for burning topics, focus shift, opposition pressure, and election-timed issues (`pilot/watches.ts`, `pilot/digest.ts`). "
        "Stale-feed toggle and last-good watermark in Controls."
    ),
    p("Languages, voice, and assistant", "Heading2"),
    p(
        "Marathi, Hindi, and English in the application UI. TTS playback of the authorized brief. Voice cannot approve. "
        "Assistant (`assistantEngine.ts`) answers from current matters and filters. Production LLM is server-side, retrieval-only."
    ),
    p("Personal workspace (Stage 2 — after SSO)", "Heading2"),
    table(
        [
            ["Area", "What it shows"],
            ["My speeches", "Your approved public statements and “correct own earlier statement” revisions, with evidence links"],
            ["My decisions", "Your approval/return actions, watch dispositions, escalations — audit-backed in production"],
            ["Today’s recommendations", "Next steps from the same watch and thin-evidence rules — not a public homepage feed"],
        ]
    ),
    p("Integrations (not a public CMS)", "Heading2"),
    p(
        "Allowlisted public sources, broadcast metadata, licensed public social, topic hashtags, SSO, server-side AI, optional digest delivery, search index — each only after legal allowlist. "
        "Source websites are inputs to ingest workers. They are not pages of this product."
    ),
    p("White-label / second tenant", "Heading2"),
    p("One application codebase; another state via configuration (mark, palette, geo, SSO). Tenant file: `src/desk/placeholderTenant.ts`."),
)

add(
    p("5. Deliverables", "Heading1"),
    table(
        [
            ["#", "Deliverable", "Content"],
            ["1", "Web application", "Maharashtra desk SPA. Static build of the application + API in production. Not a public site."],
            ["2", "Configuration package", "Regions, cities, roles, topics, MCC and feed demo controls; owner inputs (§15 of the PDF)."],
            ["3", "Operations runbook (Stage 5+)", "Digest schedule, retention, stale feed handling, incident contacts."],
        ]
    ),
)

add(
    p("6. Risk management", "Heading1"),
    table(
        [
            ["Risk", "Impact", "Mitigation", "Owner"],
            ["Wrong desk sees draft", "Leak of sensitive text", "ACC grants on every API; voice/URL tests N10", "Security"],
            ["API keys in browser bundle", "Credential theft", "Server-only AI in production", "Engineering"],
            ["Owner data not ready", "Demo only on fixtures", "Label sample; track PDF §15 checklist", "Sponsor"],
            ["Schedule slip on SSO/ingest", "Missed pilot date", "Stage gates D1–D5; defer INT-01 breadth", "PM"],
            ["Product mistaken for a website", "Wrong security model, public exposure", "SSO gate; no anonymous routes; copy says application", "PO + Security"],
        ]
    ),
)

add(
    p("7. Scheduling and estimates", "Heading1"),
    table(
        [
            ["Stage", "Duration", "Exit / demo"],
            ["1 — Application shell", "3 weeks — Not started", "D1 — leadership walkthrough of the desk application UI"],
            ["2 — Server access & drafts", "6–8 weeks", "D2 — SSO, MFA approve, drafts in DB"],
            ["3 — Evidence & topic blocks", "8–10 weeks", "D3 — ingest + five blocks; script steps 1–3, 9"],
            ["4 — Voice, AI, digests", "6 weeks", "D4 — steps 4–5; N1–N5"],
            ["5 — Hardening & go-live", "4 weeks", "D5 — full script + N1–N10"],
        ]
    ),
    p("Tracking: weekly status against stage tasks. Change control: scope changes map to a PDF requirement ID and sponsor sign-off."),
)

add(
    p("8. Solution architecture", "Heading1"),
    p("Design rules", "Heading2"),
    bullet("Check permission every time — no cached access to another desk’s drafts."),
    bullet("One application, many tenants — Maharashtra today; another state later via config."),
    bullet("Version the method — when stance counting changes, store a method version id."),
    bullet("AI helps; humans decide — the model does not approve or post."),
    bullet("The browser hosts an application, not a content website. All sensitive reads go through the API after login."),
    p("Logical system (production target)", "Heading2"),
    table(
        [
            ["From", "To", "What flows"],
            ["Browser (React SPA)", "CDN", "Application static build, i18n bundles"],
            ["Browser", "API layer (BFF)", "All reads and writes after login"],
            ["API layer", "IAM", "Every request: person, desk, action, resource"],
            ["API layer", "Trends service", "Aggregates, thin-evidence gate, comparisons"],
            ["API layer", "Drafts service", "Revisions, queue, MFA approve"],
            ["API layer", "AI service", "Retrieve from search → model → validate"],
            ["API layer", "Digest service", "07:00 IST job; same numbers as the application brief"],
            ["Ingest workers", "Evidence store", "URL, time, language, topic, place, dedup"],
            ["Evidence", "File store + search + DB", "Snapshots, citations, charts"],
            ["AI service", "Search only", "No prompt without retrieved items"],
        ]
    ),
    p("Services to add (production)", "Heading2"),
    table(
        [
            ["Service", "Job"],
            ["API layer", "Single JSON surface; auth on every call"],
            ["Login", "Customer SSO; desk roles; MFA on approve"],
            ["Ingest", "Allowlisted public sources and public social; snapshots"],
            ["Evidence", "Normalize tags; dedup; link to original URL"],
            ["Charts / trends", "Windows, denominators, SNT-02 thin rule"],
            ["Drafts", "Persistence, faithfulness gate, approval workflow"],
            ["AI", "RAG from search; TRU-02; keys in vault only"],
            ["Digests", "Scheduled delivery from the same aggregates as the brief (in-app first; email optional)"],
            ["Audit", "Tamper-evident events (AUD-01)"],
        ]
    ),
    p("Main data entities", "Heading2"),
    bullet("Tenant — name, mark, colors, languages, feature flags."),
    bullet("Observation — one public item (article, post) with link and tags."),
    bullet("Case — curated narrative + source list."),
    bullet("Draft — author, desk, state (private / waiting / approved), revision chain."),
    bullet("Subscription — opt-in digest preferences inside the application."),
    bullet("Audit line — actor, desk, time (IST), action, disposition."),
    p("Key flows", "Heading2"),
    bullet("Ingest: scheduler → fetch public source → allow list check → save URL, date, text, tags → index for search."),
    bullet("Assistant: question → load evidence for role and geography → optional model → answer in the application with citations (production: server only)."),
    bullet("Draft: private → submit → waiting → return or human approve (MFA) → approved; edits after approve start a new revision."),
    bullet("Digest: user opts in inside the application → job reads the same brief numbers → in-app notice and optional email with unsubscribe."),
    p("Content allowed as ingest inputs: public source sites, broadcast metadata, licensed public social and mapped hashtags. Not allowed: private messages, unlicensed scraping, electoral rolls."),
)

add(
    p("9. Operator acceptance script (abbreviated)", "Heading1"),
    bullet("07:00 — Morning picture in the application; digest; burning topic; crossing times."),
    bullet("07:05 — Compare Mumbai Metropolitan vs Vidarbha; five blocks."),
    bullet("07:10 — Nagpur filter; 29 items → thin evidence."),
    bullet("07:15 — City lead; voice request for other desk draft → refused."),
    bullet("07:20 — Brief playback MR / HI / EN."),
    bullet("07:30–07:45 — Spokesperson draft → approver MFA → one ready revision stored in the application (nothing posted)."),
    bullet("07:50 — MCC on; dual-hat; government desk locked."),
    bullet("08:00 — Wing lead pins; other city draft denied."),
    bullet("08:10 — Feed pause → stale → recovery without duplicate alert."),
    p(
        "Assistant explains and drafts from stored evidence; it does not approve, publish, or predict elections. "
        "Production: server-side provider; claim-level validation on drafts (TRU-02). "
        "Browser `assistantEngine.ts` uses fixtures only."
    ),
)

add(
    p("10. Target code map (Stage 1 — Not started)", "Heading1"),
    table(
        [
            ["Area", "Path"],
            ["Application shell", "src/desk/DeskApp.tsx, DeskTopbar.tsx"],
            ["Intro + home workspace", "src/desk/DeskPromo.tsx, deskPortraitMotion.ts, desk-portrait.css"],
            ["Ten sections", "src/desk/DeskViews.tsx"],
            ["Session / grants / drafts", "src/desk/deskStore.tsx, selectors.ts"],
            ["Maharashtra config", "src/desk/placeholderTenant.ts, src/desk/pilot/maharashtra.ts"],
            ["Pilot platform layer", "src/desk/pilot/ (grants, evidence, watches, digest, audit, faithfulness, intl, topicBlocks, requirements)"],
            ["i18n", "src/desk/i18n/en.ts, hi.ts, mr.ts, viewCopy.ts"],
            ["Requirement IDs", "src/desk/pilot/requirements.ts — all §11 IDs listed in Controls"],
        ]
    ),
    p(
        "Stage 1 is Not started. Production acceptance of ACC, SRC, OPS, SEC, and PIL still requires the API, SSO, ingest, and persistent audit described in Stages 2–5."
    ),
)

add(
    p("11. Owner inputs still required (PDF §15)", "Heading1"),
    bullet("Platforms and public access rights for each."),
    bullet("State team’s 15–25 approved themes and names for external demonstration."),
    bullet("Names for the two Lok Sabha and four Assembly placeholder seats."),
    bullet("Dated other-party / alliance snapshot (effective date and source)."),
)


def document_xml() -> str:
    body = "".join(SECTIONS)
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        f'<w:document xmlns:w="{NS}"><w:body>{body}'
        '<w:sectPr><w:pgSz w:w="12240" w:h="15840"/>'
        '<w:pgMar w:top="1080" w:right="1080" w:bottom="1080" w:left="1080"/></w:sectPr>'
        "</w:body></w:document>"
    )


def write_docx(path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("[Content_Types].xml", CONTENT_TYPES)
        z.writestr("_rels/.rels", RELS)
        z.writestr("word/_rels/document.xml.rels", DOC_RELS)
        z.writestr("word/styles.xml", STYLES)
        z.writestr("word/document.xml", document_xml())
        z.writestr("docProps/core.xml", CORE)
        z.writestr("docProps/app.xml", APP)


def main() -> None:
    targets = [
        Path(r"C:\Users\niles\Downloads\State-Political-Desk-ProjectPlan.docx"),
        Path(r"e:\ws\docs\project\State-Political-Desk-ProjectPlan.docx"),
    ]
    for t in targets:
        write_docx(t)
        print("wrote", t)


if __name__ == "__main__":
    main()
