import { useEffect, useRef, useState } from "react";
import { DeskCurrentView } from "./DeskViews";
import { DeskHero } from "./DeskPromo";
import { DeskAuthDialog } from "./DeskAuth";
import { DeskAssistantDock } from "./DeskAssistant";
import { DeskNewsPanel } from "./DeskNewsPanel";
import { DeskTopbar } from "./DeskTopbar";
import { DeskProvider, useDesk } from "./deskStore";
import { DeskEffects } from "./DeskEffects";
import { Note } from "./components";
import "./desk.css";
import "./desk-motion.css";
import "./desk-portrait.css";

function ReviewDialog() {
  const { pendingReviewId, setPendingReviewId, decideDraft, bundle, verifySecondFactor, secondFactorOk } = useDesk();
  const ref = useRef<HTMLDialogElement>(null);
  const [code, setCode] = useState("");

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (pendingReviewId != null) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [pendingReviewId]);

  if (pendingReviewId == null) return null;

  return (
    <dialog ref={ref} className="desk-dialog" onClose={() => setPendingReviewId(null)}>
      <h2>{bundle.reviewTitle}</h2>
      <p>{bundle.reviewBody}</p>
      <label>
        {bundle.reviewFactor}{" "}
        <input
          type="password"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          autoComplete="one-time-code"
        />
      </label>
      {secondFactorOk && <p>{bundle.reviewVerified}</p>}
      <div className="desk-act">
        <button
          type="button"
          className="primary"
          onClick={() => {
            if (!verifySecondFactor(code)) return;
            decideDraft(pendingReviewId, true);
          }}
        >
          {bundle.reviewApprove}
        </button>
        <button type="button" onClick={() => setPendingReviewId(null)}>
          {bundle.close}
        </button>
      </div>
    </dialog>
  );
}

function DeskShell() {
  const { pg, flash, stale, bundle, session, setIntroBlocking } = useDesk();
  const [introCover, setIntroCover] = useState(true);
  const guestLanding = pg === 0 && !session && !introCover;
  const showChapterContent = !introCover && (Boolean(session) || pg !== 0);

  useEffect(() => {
    setIntroBlocking(pg === 0 && introCover);
  }, [introCover, pg, setIntroBlocking]);

  useEffect(() => {
    if (introCover) return;
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pg, introCover]);

  return (
    <div
      className={`app desk-app-wrap desk-theme-portrait${pg === 0 && introCover ? " is-intro" : ""}${guestLanding ? " is-guest-landing" : ""}`}
    >
      {!(pg === 0 && introCover) && (
        <div className="desk-field" aria-hidden="true">
          <div className="desk-field-wash" />
          <div className="desk-field-rays" />
          <div className="desk-field-lotus desk-field-lotus--a" />
          <div className="desk-field-lotus desk-field-lotus--b" />
          <div className="desk-field-lotus desk-field-lotus--c" />
        </div>
      )}
      {!(pg === 0 && introCover) && <DeskTopbar />}
      <DeskEffects />
      {pg === 0 && (
        <DeskHero introDone={!introCover} onIntroDone={() => setIntroCover(false)} />
      )}
      <main aria-hidden={pg === 0 && (introCover || guestLanding) ? true : undefined}>
        <div className="wrap">
          <section
            className={showChapterContent ? "chapter desk-chapter" : "chapter desk-chapter desk-chapter--intro-hidden"}
            aria-label={bundle.pages[pg]}
            aria-hidden={!showChapterContent}
          >
            {showChapterContent ? (
              <>
                <DeskPageHead bundle={bundle} pg={pg} stale={stale} flash={flash} />
                <DeskCurrentView />
              </>
            ) : null}
          </section>
        </div>
      </main>
      <ReviewDialog />
      <DeskAuthDialog />
      <DeskNewsPanel />
      {session && !introCover && <DeskAssistantDock />}
    </div>
  );
}

function DeskPageHead({
  bundle,
  pg,
  stale,
  flash,
}: {
  bundle: ReturnType<typeof useDesk>["bundle"];
  pg: number;
  stale: boolean;
  flash: string;
}) {
  const showStale = stale && pg !== 3 && pg !== 4;
  if (!showStale && !flash) return null;

  return (
    <div className="desk-page-head desk-reveal is-in">
      <div role="status" className="desk-status">
        {showStale && <Note>{bundle.staleNotice}</Note>}
        {flash && <Note>{flash}</Note>}
      </div>
    </div>
  );
}

export function DeskApp() {
  return (
    <DeskProvider>
      <DeskShell />
    </DeskProvider>
  );
}