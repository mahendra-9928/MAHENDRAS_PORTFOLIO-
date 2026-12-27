"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import type { State } from "@/lib/model";
import { Mark } from "../Art";
import Editor from "./Editor";

type Grant = { state: State; nonce: string; expires: number };
export default function Lock({
  setup = false,
  unavailable = "",
}: {
  setup?: boolean;
  unavailable?: string;
}) {
  const [create, setCreate] = useState(setup);
  const [grant, setGrant] = useState<Grant | null>(null);
  const [issue, error] = useState("");
  const [busy, setBusy] = useState(false);
  const [visible, toggle] = useState(false);
  const pending = useRef(false);
  useEffect(() => {
    function restore(e: PageTransitionEvent) {
      if (e.persisted) {
        setGrant(null);
        error("Please sign in again.");
      }
    }
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, []);
  useEffect(() => {
    if (!grant) return;
    function expire() {
      setGrant(null);
      error("Your editor session has expired. Sign in again.");
    }
    const timer = window.setTimeout(
      expire,
      Math.max(grant.expires - Date.now(), 0),
    );
    const onReturn = () => {
      if (Date.now() >= grant.expires) expire();
    };
    document.addEventListener("visibilitychange", onReturn);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onReturn);
    };
  }, [grant]);

  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending.current) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const password = String(data.get("password"));
    if (create && password !== data.get("again")) {
      error("Passwords do not match.");
      return;
    }
    if (create && password.trim().length < 16) {
      error("Use at least 16 characters.");
      return;
    }
    pending.current = true;
    setBusy(true);
    error("");
    try {
      const res = await fetch("/api/access", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Portfolio-Editor": "unlock",
        },
        body: JSON.stringify({ action: create ? "setup" : "unlock", password }),
      });
      const result = (await res.json()) as Grant & { error?: string };
      if (!res.ok) {
        if (res.status === 409) setCreate(false);
        error(result.error || "Sign-in failed.");
        return;
      }
      form.reset();
      toggle(false);
      setCreate(false);
      setGrant(result);
      window.scrollTo(0, 0);
    } catch {
      error("Unable to connect. Please try again.");
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  async function logout() {
    if (!grant) return;
    setBusy(true);
    setGrant(null);
    error("");
    try {
      const response = await fetch("/api/access", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Portfolio-Editor": grant.nonce,
        },
        body: JSON.stringify({ action: "logout" }),
      });
      if (!response.ok)
        error("Editor locked. Server sign-out could not be confirmed.");
    } catch {
      error("Editor locked. Server sign-out could not be confirmed.");
    } finally {
      setBusy(false);
    }
  }
  if (grant)
    return <Editor initial={grant.state} nonce={grant.nonce} logout={logout} />;
  return (
    <main className="access">
      <form method="post" className="access-card" onSubmit={login}>
        <div className="access-brand">
          <a aria-label="Back to portfolio" href="/">
            <Mark brand="MS" />
          </a>
          <span>
            <LockKeyhole size={16} />
            Owner only
          </span>
        </div>
        <h1>{create ? "Set a password" : "Admin login"}</h1>
        <p>
          {unavailable ||
            (create
              ? "Choose a separate password for your portfolio. Save it in your password manager."
              : "Enter your portfolio password to open the editor.")}
        </p>
        {!unavailable && (
          <>
            <div className="password-field">
              <label className="field">
                <span>{create ? "New admin password" : "Admin password"}</span>
                <input
                  name="password"
                  type={visible ? "text" : "password"}
                  autoComplete={create ? "new-password" : "current-password"}
                  minLength={create ? 16 : 1}
                  maxLength={128}
                  required
                  placeholder={
                    create ? "At least 16 characters" : "Enter password"
                  }
                />
              </label>
              <button
                type="button"
                aria-label={visible ? "Hide password" : "Show password"}
                onClick={() => toggle(!visible)}
              >
                {visible ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {create && (
              <label className="field">
                <span>Confirm password</span>
                <input
                  name="again"
                  type="password"
                  autoComplete="new-password"
                  required
                  maxLength={128}
                />
              </label>
            )}
            {issue && (
              <p className="access-alert" role="alert">
                {issue}
              </p>
            )}
            <button className="pill primary" type="submit" disabled={busy}>
              {busy
                ? "Please wait…"
                : create
                  ? "Set password & open editor"
                  : "Sign in"}
            </button>
          </>
        )}
        <a href="/" className="access-return">
          Back to portfolio
        </a>
      </form>
    </main>
  );
}
