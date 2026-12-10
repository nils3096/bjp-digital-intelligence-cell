import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { assistantAiReady, streamDeskAssistantChat, type AssistantChatTurn } from "./assistantAi";
import { answerDeskQuestion, buildAssistantSuggestions } from "./assistantEngine";
import { useDesk } from "./deskStore";

type ChatLine = { id: string; role: "user" | "assistant"; text: string };

function welcomeLine(text: string): ChatLine {
  return { id: "welcome", role: "assistant", text };
}

function DeskAssistantPanel({ onClose }: { onClose: () => void }) {
  const desk = useDesk();
  const {
    bundle,
    locale,
    trending,
    records,
    g,
    topicIndex,
    period,
    party,
    pg,
    stale,
    liveBreaking,
    liveStories,
    session,
    openAuth,
    consumeAssistantCredit,
    refundAssistantCredit,
    creditLeft,
    go,
  } = desk;
  const v = bundle.view;
  const dir = v.directory;

  const ctx = useMemo(
    () => ({ bundle, locale, trending, records, g, topicIndex, period, party, pg, stale, liveBreaking, liveStories }),
    [bundle, locale, trending, records, g, topicIndex, period, party, pg, stale, liveBreaking, liveStories],
  );

  const suggestions = useMemo(() => buildAssistantSuggestions(ctx), [ctx]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [lines, setLines] = useState<ChatLine[]>(() => [welcomeLine(v.assistantWelcome)]);
  const logRef = useRef<HTMLDivElement>(null);
  const aiReady = assistantAiReady();

  useEffect(() => {
    setLines((prev) => {
      if (prev.length === 1 && prev[0]?.id === "welcome") {
        return [{ ...prev[0]!, text: v.assistantWelcome }];
      }
      return prev;
    });
  }, [v.assistantWelcome]);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, busy]);

  const answerFromDeskData = useCallback(
    (q: string) => {
      const local = answerDeskQuestion(ctx, q);
      if (local.action?.type === "go") go(local.action.page);
      return local.text;
    },
    [ctx, go],
  );

  const ask = useCallback(
    async (question: string) => {
      const q = question.trim();
      if (!q || busy) return;
      if (!session) {
        openAuth();
        return;
      }
      setInput("");
      const userId = `${Date.now()}-u`;
      const assistantId = `${Date.now()}-a`;
      setLines((prev) => [
        ...prev,
        { id: userId, role: "user", text: q },
        { id: assistantId, role: "assistant", text: "" },
      ]);

      if (!aiReady) {
        const text = answerFromDeskData(q);
        setLines((prev) => prev.map((line) => (line.id === assistantId ? { ...line, text } : line)));
        return;
      }

      const spend = consumeAssistantCredit();
      if (!spend.ok) {
        setLines((prev) =>
          prev.map((line) => (line.id === assistantId ? { ...line, text: dir.assistantNoCredits } : line)),
        );
        return;
      }

      setBusy(true);
      setStreamingId(assistantId);

      const history: AssistantChatTurn[] = lines
        .filter((line) => line.id !== "welcome" && line.text.trim())
        .map((line) => ({ role: line.role, content: line.text }));

      const append = (chunk: string) => {
        setLines((prev) =>
          prev.map((line) => (line.id === assistantId ? { ...line, text: line.text + chunk } : line)),
        );
      };

      const result = await streamDeskAssistantChat(ctx, q, history, append);
      if (!result.ok) {
        refundAssistantCredit();
        const text = answerFromDeskData(q);
        setLines((prev) => prev.map((line) => (line.id === assistantId ? { ...line, text } : line)));
      }
      setStreamingId(null);
      setBusy(false);
    },
    [
      aiReady,
      busy,
      ctx,
      lines,
      session,
      openAuth,
      answerFromDeskData,
      consumeAssistantCredit,
      refundAssistantCredit,
      dir.assistantNoCredits,
    ],
  );

  return (
    <div className="desk-assistant desk-assistant--panel" aria-labelledby="desk-assistant-title">
      <div className="desk-assistant-head">
        <span className="desk-assistant-title" id="desk-assistant-title">
          {v.assistantTitle}
        </span>
        <button type="button" className="desk-assistant-close" onClick={onClose}>
          {bundle.close}
        </button>
      </div>

      {session && suggestions.length > 0 && (
        <div className="desk-assistant-suggest">
          <span className="desk-assistant-suggest-label">{v.assistantSuggested}</span>
          <div className="desk-assistant-chips">
            {suggestions.map((s) => (
              <button key={s.id} type="button" className="desk-assistant-chip" onClick={() => void ask(s.query)}>
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="desk-assistant-log" ref={logRef} role="log" aria-live="polite" aria-relevant="additions">
        {lines.map((line) => (
          <ChatBubble
            key={line.id}
            line={line}
            thinkingLabel={v.assistantThinking}
            activeStream={busy && line.id === streamingId}
          />
        ))}
      </div>

      {!session ? (
        <div className="desk-act">
          <p className="desk-assistant-line assistant">{dir.assistantNeedLogin}</p>
          <button type="button" className="primary" onClick={openAuth}>
            {dir.gateCta}
          </button>
        </div>
      ) : (
        <form
          className="desk-assistant-form"
          onSubmit={(e) => {
            e.preventDefault();
            void ask(input);
          }}
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={v.assistantPlaceholder}
            aria-label={v.assistantPlaceholder}
            disabled={busy || (aiReady && creditLeft <= 0)}
            autoComplete="off"
          />
          <button
            type="submit"
            className="desk-assistant-send"
            disabled={busy || !input.trim() || (aiReady && creditLeft <= 0)}
          >
            {v.assistantSend}
          </button>
          {session && !aiReady && (
            <p className="desk-assistant-line assistant desk-assistant-note">{dir.assistantLocalMode}</p>
          )}
        </form>
      )}
    </div>
  );
}

export function DeskAssistantDock() {
  const { bundle } = useDesk();
  const v = bundle.view;
  const [open, setOpen] = useState(false);
  const [panelKey, setPanelKey] = useState(0);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function dismiss() {
    setOpen(false);
  }

  function closeAndClear() {
    setPanelKey((n) => n + 1);
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        className="desk-assist-fab"
        aria-label={v.assistantOpen}
        aria-expanded={open}
        aria-controls="desk-assistant-dialog"
        hidden={open}
        onClick={() => setOpen(true)}
      >
        <img src={`${import.meta.env.BASE_URL}desk/party-lotus.png`} alt="" width={52} height={52} />
      </button>
      {open && (
        <button type="button" className="desk-assist-backdrop" aria-label={bundle.close} onClick={dismiss} />
      )}
      <div
        id="desk-assistant-dialog"
        className={open ? "desk-assist-dock is-open" : "desk-assist-dock"}
        role="dialog"
        aria-modal={open}
        aria-labelledby="desk-assistant-title"
        hidden={!open}
      >
        <DeskAssistantPanel key={panelKey} onClose={closeAndClear} />
      </div>
    </>
  );
}

function ChatBubble({
  line,
  thinkingLabel,
  activeStream,
}: {
  line: ChatLine;
  thinkingLabel: string;
  activeStream?: boolean;
}) {
  if (line.role === "assistant" && !line.text) {
    if (activeStream) {
      return <p className="desk-assistant-line assistant thinking">{thinkingLabel}</p>;
    }
    return null;
  }
  return (
    <p
      className={[
        "desk-assistant-line",
        line.role,
        activeStream && line.role === "assistant" ? "is-streaming" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {line.text.split("\n").map((part, i) => (
        <span key={i}>
          {i > 0 && <br />}
          {part}
        </span>
      ))}
    </p>
  );
}
