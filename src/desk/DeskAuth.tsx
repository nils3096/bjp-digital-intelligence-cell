import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ISSUED_OTP, initialsOf, isEmail, isIndianMobile } from "./auth";
import { digitsOf } from "./directory";
import { useDesk } from "./deskStore";

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export function DeskAuthControl() {
  const { session, openAuth, signOut, bundle, currentDesk, creditLeft } = useDesk();
  const [menu, setMenu] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const auth = bundle.auth;

  useEffect(() => {
    if (!menu) return;
    const onDoc = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setMenu(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [menu]);

  useEffect(() => setMenu(false), [session]);

  if (!session) {
    return (
      <button type="button" className="desk-auth-launch" onClick={openAuth}>
        {auth.login}
      </button>
    );
  }

  return (
    <div className="desk-auth-session" ref={wrapRef}>
      <button
        type="button"
        className="desk-auth-chip"
        aria-expanded={menu}
        aria-haspopup="menu"
        aria-label={auth.sessionAria}
        onClick={() => setMenu((v) => !v)}
      >
        <span className="desk-auth-avatar" aria-hidden>
          {initialsOf(session.name)}
        </span>
        <span className="desk-auth-chip-name">{session.name}</span>
      </button>
      {menu && (
        <div className="desk-auth-menu" role="menu">
          <p className="desk-auth-menu-name">{session.name}</p>
          <p className="desk-auth-menu-handle">{session.handle}</p>
          {currentDesk && (
            <p className="desk-auth-menu-via">
              {currentDesk.name} · {bundle.view.directory.creditsLeft.replace("{n}", String(creditLeft))}
            </p>
          )}
          <p className="desk-auth-menu-via">{auth.signedInWith.replace("{method}", auth.methodIssued)}</p>
          <button type="button" role="menuitem" onClick={() => signOut()}>
            {auth.signOut}
          </button>
        </div>
      )}
    </div>
  );
}

export function DeskAuthDialog() {
  const { authOpen, closeAuth, requestOtp, verifyIssuedOtp, bundle } = useDesk();
  const auth = bundle.auth;
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [identity, setIdentity] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (authOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [authOpen]);

  useEffect(() => {
    if (!authOpen) {
      setIdentity("");
      setOtp("");
      setOtpSent(false);
      setError("");
      setNote("");
      setBusy(false);
    }
  }, [authOpen]);

  const run = async (work: () => Promise<void> | void) => {
    setError("");
    setNote("");
    setBusy(true);
    try {
      await work();
    } finally {
      setBusy(false);
    }
  };

  const send = () => {
    const value = identity.trim();
    if (!value) {
      setError(auth.errorIdentity);
      return;
    }
    if (value.includes("@") ? !isEmail(value) : !isIndianMobile(value)) {
      setError(value.includes("@") ? auth.errorEmail : auth.errorMobile);
      return;
    }
    void run(async () => {
      await wait(350);
      const result = requestOtp(value);
      if (!result.ok) {
        setError(result.reason === "disabled" ? auth.errorDisabled : auth.errorUnknown);
        return;
      }
      setOtpSent(true);
      const shown = value.includes("@") ? value : `+91 ${digitsOf(value)}`;
      setNote(auth.otpSentTo.replace("{identity}", shown));
    });
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!otpSent) {
      send();
      return;
    }
    if (otp.trim() !== ISSUED_OTP) {
      setError(auth.errorOtp);
      return;
    }
    void run(async () => {
      await wait(300);
      const result = verifyIssuedOtp(otp.trim());
      if (!result.ok) setError(result.reason === "otp" ? auth.errorOtp : auth.errorUnknown);
    });
  };

  if (!authOpen) return null;

  return (
    <dialog ref={ref} className="desk-dialog desk-auth-dialog" aria-labelledby={titleId} onClose={closeAuth}>
      <h2 id={titleId}>{auth.title}</h2>
      <p className="desk-auth-sub">{auth.subtitle}</p>
      <form className="desk-auth-form" onSubmit={onSubmit}>
        <label>
          {auth.identityLabel}
          <input
            value={identity}
            onChange={(e) => setIdentity(e.target.value)}
            autoComplete="username"
            disabled={busy || otpSent}
            placeholder={auth.identityPlaceholder}
          />
        </label>
        {otpSent && (
          <label>
            {auth.otpLabel}
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/[^\d]/g, "").slice(0, 6))}
              disabled={busy}
            />
          </label>
        )}
        <button type="submit" className="primary desk-auth-submit" disabled={busy}>
          {busy ? auth.signingIn : otpSent ? auth.verifyOtp : auth.sendOtp}
        </button>
        {otpSent && (
          <button type="button" className="desk-auth-switch" disabled={busy} onClick={send}>
            {auth.resendOtp}
          </button>
        )}
      </form>
      {error && (
        <p className="desk-auth-error" role="alert">
          {error}
        </p>
      )}
      {note && (
        <p className="desk-auth-note" role="status">
          {note}
        </p>
      )}
      <p className="desk-auth-hint">{auth.issuedNote}</p>
      <div className="desk-act">
        <button type="button" onClick={closeAuth} disabled={busy}>
          {bundle.close}
        </button>
      </div>
    </dialog>
  );
}
