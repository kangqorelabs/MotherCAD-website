"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Check, Copy, MonitorSmartphone } from "lucide-react";

type State =
  | { kind: "wait" }
  | { kind: "go"; url: string; code: string }
  | { kind: "error"; message: string }
  | { kind: "bad" };

/** What the address of this page carries. The app's own address is always this computer (127.0.0.1): only the port
 *  number comes from outside, and it must be a plain port number. `s` is the number the app made for this sign-in. */
export function readAppLogin(search: string, hash: string): State {
  const q = new URLSearchParams(search), h = new URLSearchParams(hash.replace(/^#/, ""));
  const portText = q.get("port") ?? "", s = q.get("s") ?? "", code = q.get("code") ?? "";
  const port = /^[0-9]{4,5}$/.test(portText) ? Number(portText) : 0;
  if (port < 1024 || port > 65535 || !/^[0-9a-f]{32}$/.test(s)) return { kind: "bad" };
  const error = q.get("error") ?? h.get("error");
  if (error || !code) return { kind: "error", message: q.get("error_description") ?? h.get("error_description") ?? "" };
  if (!/^[A-Za-z0-9._~-]{8,128}$/.test(code)) return { kind: "bad" };
  return { kind: "go", url: `http://127.0.0.1:${port}/login?s=${s}&code=${encodeURIComponent(code)}`, code };
}

/**
 * mothercad.com/app-login: the last step of "Continue with Google" in the MotherCAD app. The code in the address is
 * worth nothing by itself: only the app that started the sign-in holds the secret that turns it into a session, and
 * the code works once, for a few minutes. This page signs nobody in on the website.
 */
export default function AppLoginPanel() {
  const t = useTranslations("appLogin");
  const [state, setState] = useState<State>({ kind: "wait" });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const st = readAppLogin(window.location.search, window.location.hash);
    setState(st);
    if (st.kind !== "go") return;
    // Go to the app once. A visitor who comes back here (the app did not answer) gets the code to copy instead.
    const key = "mothercad-app-login:" + st.code;
    let went = false;
    try { went = sessionStorage.getItem(key) === "1"; sessionStorage.setItem(key, "1"); } catch { /* storage blocked: go */ }
    if (!went) window.location.assign(st.url);
  }, []);

  function copy() {
    if (state.kind !== "go") return;
    navigator.clipboard?.writeText(state.code).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); });
  }

  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-[#2e67f0]/15 blur-[130px]" />
      <div className="container-k relative mx-auto max-w-2xl py-16 lg:py-24">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2e67f0] to-[#62d4f5] shadow-[0_12px_40px_-12px_rgba(46,103,240,.9)]"><MonitorSmartphone size={26} /></span>
        {state.kind === "wait" ? (
          <div className="mt-8 h-40 animate-pulse rounded-2xl bg-white/[.04]" />
        ) : state.kind === "go" ? (
          <>
            <h1 className="mt-6 text-[clamp(2rem,4vw,3rem)] font-semibold leading-tight tracking-tight">{t("going")}</h1>
            <p className="mt-4 text-lg text-white/65">{t("goingText")}</p>
            <div className="mt-8 rounded-3xl bg-[#121317] p-7 ring-1 ring-white/10 sm:p-9">
              <h2 className="text-xl font-semibold">{t("fallbackTitle")}</h2>
              <p className="mt-2 text-white/65">{t("fallbackText")}</p>
              <input readOnly value={state.code} onFocus={(e) => e.currentTarget.select()} aria-label={t("codeLabel")}
                className="mt-5 w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-center font-mono text-[15px] text-[#9bd3ff] outline-none" />
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <button onClick={copy} className="btn btn-logo justify-center">{copied ? <Check size={18} /> : <Copy size={18} />} {copied ? t("copied") : t("copy")}</button>
                <a href={state.url} className="btn justify-center border border-white/20 text-white/85 hover:border-white/50">{t("again")}</a>
              </div>
            </div>
          </>
        ) : state.kind === "error" ? (
          <>
            <h1 className="mt-6 text-[clamp(2rem,4vw,3rem)] font-semibold leading-tight tracking-tight">{t("errorTitle")}</h1>
            <p className="mt-4 text-lg text-white/65">{t("errorText")}</p>
            {state.message && <p role="alert" className="mt-6 rounded-xl bg-red-500/10 px-4 py-3 text-[15px] text-red-300">{state.message}</p>}
          </>
        ) : (
          <>
            <h1 className="mt-6 text-[clamp(2rem,4vw,3rem)] font-semibold leading-tight tracking-tight">{t("badTitle")}</h1>
            <p className="mt-4 text-lg text-white/65">{t("badText")}</p>
          </>
        )}
      </div>
    </section>
  );
}
