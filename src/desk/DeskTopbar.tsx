import { useEffect, useState } from "react";
import { DeskAuthControl } from "./DeskAuth";
import { DeskIstClock } from "./DeskIstClock";
import { DeskBreakingTicker } from "./DeskPromo";
import { useDesk } from "./deskStore";
import type { DeskLocale } from "./i18n";
import { TENANT } from "./tenant";

const UI_LOCALES: DeskLocale[] = ["en", "hi", "mr"];

export function DeskTopbar() {
  const { pg, go, bundle, setLocale, locale, session, directory, setActiveDesk, currentDesk, creditLeft } = useDesk();
  const [menu, setMenu] = useState(false);
  const desks = directory.desks.filter((d) => session?.deskIds.includes(d.id));

  useEffect(() => setMenu(false), [pg]);

  const guestShell = !session;

  return (
    <header className={`topbar desk-topbar${guestShell ? " desk-topbar--guest" : ""}`}>
      <div className="desk-nav-shell">
        <div className="wrap desk-topbar-main">
          <div className="desk-brand-block">
            <button type="button" className="brand desk-brand-btn" onClick={() => go(0)}>
              <span className="desk-brand-mark-wrap">
                <img src={TENANT.brandMarkSrc} alt="" className="desk-brand-mark" width={36} height={36} decoding="async" />
              </span>
              <span>
                <strong>{bundle.brandTitle}</strong>
              </span>
            </button>
            <DeskIstClock />
          </div>

          {!guestShell && (
            <button type="button" className="nav-toggle" aria-expanded={menu} onClick={() => setMenu((v) => !v)}>
              Menu
            </button>
          )}

          <div className="tools desk-tools">
            {session && desks.length > 0 && (
              <label className="desk-tool-label">
                {bundle.view.directory.desksTitle}
                <select
                  value={session.activeDeskId}
                  onChange={(e) => setActiveDesk(e.target.value)}
                  disabled={desks.length < 2}
                  aria-label={bundle.view.directory.desksTitle}
                >
                  {desks.map((desk) => (
                    <option key={desk.id} value={desk.id}>
                      {desk.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {session && currentDesk && (
              <span className="desk-credit-chip">{bundle.view.directory.creditsLeft.replace("{n}", String(creditLeft))}</span>
            )}
            <label className="desk-tool-label">
              {bundle.uiLanguage}
              <select value={locale} onChange={(e) => setLocale(e.target.value as DeskLocale)} aria-label={bundle.uiLanguage}>
                {UI_LOCALES.map((code, i) => (
                  <option key={code} value={code}>
                    {bundle.languageNames[i]}
                  </option>
                ))}
              </select>
            </label>
            <DeskAuthControl />
          </div>
        </div>

        {!guestShell && (
          <nav
            className={menu ? "nav open desk-nav-pages" : "nav desk-nav-pages"}
            aria-label={bundle.navAria}
          >
            <div className="wrap desk-nav-track">
              {bundle.pages.map((label, i) => (
                <div className="nav-item" key={label}>
                  <button
                    type="button"
                    className={pg === i ? "active" : undefined}
                    aria-current={pg === i ? "page" : undefined}
                    title={label}
                    onClick={() => {
                      go(i);
                      setMenu(false);
                    }}
                  >
                    {bundle.navShort[i] ?? label}
                  </button>
                </div>
              ))}
            </div>
          </nav>
        )}
      </div>
      {!guestShell && <DeskBreakingTicker />}
      <div className="desk-scroll-progress-wrap" aria-hidden>
        <div className="desk-scroll-progress" />
      </div>
    </header>
  );
}
