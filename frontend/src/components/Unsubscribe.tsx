import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, Loader2, MailX } from "lucide-react";
import { useI18n } from "../i18n";

type State = "idle" | "sending" | "done" | "error";

// The token lives in the URL fragment so the email address never reaches
// server logs. A button press is required so link scanners in mail clients
// can't unsubscribe people by just opening the link.
function readToken(): string | null {
  return new URLSearchParams(window.location.hash.slice(1)).get("t");
}

export function Unsubscribe() {
  const { t, home } = useI18n();
  const tu = t.booking.unsubscribe;
  const [token] = useState(readToken);
  const [state, setState] = useState<State>(token ? "idle" : "error");

  async function confirm() {
    setState("sending");
    try {
      const res = await fetch("/api/unsubscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center bg-card rounded-2xl shadow-xl border border-border p-8">
        <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
          {state === "done" ? (
            <Check className="w-8 h-8 text-green-600" />
          ) : (
            <MailX className="w-8 h-8 text-primary-dark" />
          )}
        </div>

        {state === "done" && (
          <>
            <h1 className="font-[family-name:var(--font-serif)] text-2xl font-semibold mb-2">
              {tu.doneTitle}
            </h1>
            <p className="text-muted-foreground text-sm mb-6">
              {tu.doneText}
            </p>
          </>
        )}

        {state === "error" && (
          <>
            <h1 className="font-[family-name:var(--font-serif)] text-2xl font-semibold mb-2">
              {tu.errorTitle}
            </h1>
            <p className="text-muted-foreground text-sm mb-6">
              {tu.errorText}
            </p>
          </>
        )}

        {(state === "idle" || state === "sending") && (
          <>
            <h1 className="font-[family-name:var(--font-serif)] text-2xl font-semibold mb-2">
              {tu.title}
            </h1>
            <p className="text-muted-foreground text-sm mb-6">
              {tu.text}
            </p>
            <button
              onClick={confirm}
              disabled={state === "sending"}
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2.5 rounded-full text-sm font-medium hover:bg-primary-dark transition-colors mb-4 cursor-pointer disabled:opacity-60"
            >
              {state === "sending" && <Loader2 className="w-4 h-4 animate-spin" />}
              {tu.button}
            </button>
          </>
        )}

        <div>
          <Link to={home} className="text-sm text-primary hover:underline">
            {t.booking.result.backHome}
          </Link>
        </div>
      </div>
    </div>
  );
}
