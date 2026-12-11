"use client";

import { useActionState } from "react";
import { requestLoginLink, type LoginState } from "@/app/admin/actions";
import { btnPrimary, fieldLabel, input, noticeError, noticeInfo } from "./ui";

const initialState: LoginState = { status: "idle" };

export function LoginForm() {
  const [state, formAction, pending] = useActionState(requestLoginLink, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="login-email" className={fieldLabel}>
          Email address
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          defaultValue={state.status === "idle" ? "" : state.email}
          className={input}
        />
      </div>
      <button type="submit" disabled={pending} className={`${btnPrimary} min-h-12 w-full`}>
        {pending ? "Sending…" : "Email me a sign-in link"}
      </button>
      <div aria-live="polite">
        {state.status === "sent" && (
          <p className={noticeInfo}>
            Check your email. If <strong>{state.email}</strong> is allowed to sign in, a link is on its way. It works
            once, within the next 20 minutes. Check your spam folder if it hasn’t arrived after a few minutes.
          </p>
        )}
        {state.status === "error" && <p className={noticeError}>{state.error}</p>}
      </div>
    </form>
  );
}
