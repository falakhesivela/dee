"use client";

import { useActionState } from "react";
import { sendEnquiry, type EnquiryFields, type EnquiryState } from "@/app/actions";
import { Turnstile } from "./Turnstile";
import { btnNavy } from "./ui";

const field =
  "h-12 rounded-[3px] border border-field-line bg-white px-3.5 text-base text-navy transition-[border-color,box-shadow] duration-200 focus:border-gold focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-gold)_20%,transparent)] focus:outline-none";
const label = "text-[14.5px] font-bold text-navy";
const notice = "mt-4 mb-0 rounded-[3px] border-l-4 bg-white px-4 py-3 text-[15px] leading-[1.55]";

const initialState: EnquiryState = { status: "idle" };
const empty: EnquiryFields = { name: "", phone: "", email: "", area: "", message: "", consent: false };

export function ContactForm({
  areas,
  title,
  send,
  onCream = false,
}: {
  areas: string[];
  title: string;
  /** The submit button's wording. */
  send: string;
  /** The form's own background is cream, so on a cream section it's white instead. */
  onCream?: boolean;
}) {
  const [state, formAction, pending] = useActionState(sendEnquiry, initialState);
  // React clears the form after every submit. If sending failed, refill it
  // with what the visitor typed so they don't lose their message.
  const values = state.status === "error" ? state.fields : empty;

  return (
    <form
      aria-label="Consultation request"
      action={formAction}
      className={`flex min-w-0 flex-[1_1_460px] flex-col gap-5 rounded border border-t-4 border-card-line border-t-navy p-[clamp(26px,4vw,44px)] ${onCream ? "bg-white" : "bg-cream"}`}
    >
      <h3 className="mt-0 mb-1 font-display text-[27px] font-normal text-navy">{title}</h3>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-5">
        <div className="flex flex-col gap-[7px]">
          <label htmlFor="f-name" className={label}>
            Full name
          </label>
          <input
            id="f-name"
            name="name"
            className={field}
            type="text"
            autoComplete="name"
            maxLength={120}
            defaultValue={values.name}
            required
          />
        </div>
        <div className="flex flex-col gap-[7px]">
          <label htmlFor="f-phone" className={label}>
            Phone number
          </label>
          <input
            id="f-phone"
            name="phone"
            className={field}
            type="tel"
            autoComplete="tel"
            maxLength={30}
            defaultValue={values.phone}
            required
          />
        </div>
      </div>

      <div className="flex flex-col gap-[7px]">
        <label htmlFor="f-email" className={label}>
          Email address
        </label>
        <input
          id="f-email"
          name="email"
          className={field}
          type="email"
          autoComplete="email"
          maxLength={254}
          defaultValue={values.email}
        />
      </div>

      <div className="flex flex-col gap-[7px]">
        <label htmlFor="f-area" className={label}>
          What do you need help with?
        </label>
        {/* React doesn't apply a new defaultValue to a <select> that is already
            on the page, so the key remounts it when the value to restore changes. */}
        <select id="f-area" name="area" className={`${field} px-3`} key={values.area} defaultValue={values.area}>
          <option value="">Please select</option>
          {areas.map((area) => (
            <option key={area}>{area}</option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-[7px]">
        <label htmlFor="f-msg" className={label}>
          Tell us briefly about your matter
        </label>
        <textarea
          id="f-msg"
          name="message"
          rows={5}
          maxLength={5000}
          defaultValue={values.message}
          className={`${field} h-auto resize-y py-3 leading-normal`}
        />
      </div>

      {/* Spam trap: hidden from people, but bots tend to fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label htmlFor="f-gotcha">Leave this field empty</label>
        <input id="f-gotcha" name="_gotcha" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex items-start gap-3">
        <input
          id="f-consent"
          name="consent"
          type="checkbox"
          defaultChecked={values.consent}
          required
          className="mt-0.5 size-5 flex-none accent-navy"
        />
        <label htmlFor="f-consent" className="text-sm leading-[1.55] text-body">
          I consent to DB Tsamaesi Attorneys Inc. using my details to respond to this enquiry, in line with the
          Protection of Personal Information Act (POPIA) and our{" "}
          {/* New tab, so following the link doesn't lose what's typed in the form. */}
          <a href="/privacy" target="_blank" rel="noopener">
            Privacy Notice
          </a>
          .
        </label>
      </div>

      {/* A new state arrives after every submission, which spent the token. */}
      <Turnstile resetKey={state} />

      <div>
        <button
          type="submit"
          disabled={pending}
          className={`${btnNavy} min-h-[54px] w-full cursor-pointer border-0 text-base disabled:cursor-wait disabled:opacity-75`}
        >
          {pending ? "Sending…" : send}
        </button>
        <div aria-live="polite">
          {state.status === "sent" && (
            <p className={`${notice} border-gold text-navy`}>
              Thank you. Your message has been sent and we will contact you soon.
            </p>
          )}
          {state.status === "error" && <p className={`${notice} border-[#b42318] text-[#8a1c12]`}>{state.error}</p>}
        </div>
      </div>
    </form>
  );
}
