"use server";

import { after } from "next/server";
import { Resend, type CreateEmailOptions } from "resend";
import { getContent } from "@/lib/content";
import { saveEnquiry } from "@/lib/enquiries";
import { firm, siteUrl } from "@/lib/site";

export type EnquiryFields = {
  name: string;
  phone: string;
  email: string;
  area: string;
  message: string;
  consent: boolean;
};

export type EnquiryState =
  | { status: "idle" }
  | { status: "sent" }
  // The submitted fields come back so the form can refill them.
  | { status: "error"; error: string; fields: EnquiryFields };

// Single-line fields: collapse line breaks so they can't spill into the subject.
function line(value: FormDataEntryValue | null, max: number) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function validate(f: EnquiryFields, enquiryAreas: string[]) {
  if (!f.name) return "Please enter your full name.";
  if ((f.phone.match(/\d/g) ?? []).length < 7) return "Please enter a valid phone number.";
  if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) return "Please enter a valid email address.";
  if (f.area && !enquiryAreas.includes(f.area)) return "Please choose what you need help with from the list.";
  if (!f.consent) return "Please tick the consent box so we can respond to your enquiry.";
  return null;
}

// Asks Cloudflare whether the Turnstile token the widget added to the form is genuine.
async function passedBotCheck(token: string, secret: string) {
  if (!token) return false;
  const outcome = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret, response: token }),
  })
    .then((res) => res.json() as Promise<{ success?: boolean; "error-codes"?: string[] }>)
    .catch((error: unknown) => ({ success: false, "error-codes": [String(error)] }));
  if (!outcome.success) console.warn("Contact form: Turnstile check failed.", outcome["error-codes"]);
  return outcome.success === true;
}

// Resend reports most failures in `error` instead of throwing. The catch covers
// network errors.
async function send(resend: Resend, label: string, email: CreateEmailOptions) {
  const { error } = await resend.emails.send(email).catch((error: unknown) => ({ error }));
  if (error) console.error(`Contact form: Resend could not send the ${label}.`, error);
  return !error;
}

export async function sendEnquiry(_prev: EnquiryState, formData: FormData): Promise<EnquiryState> {
  // A hidden field people never see. Bots that fill in every input get a fake success.
  if (formData.get("_gotcha")) return { status: "sent" };

  const fields: EnquiryFields = {
    name: line(formData.get("name"), 120),
    phone: line(formData.get("phone"), 30),
    email: line(formData.get("email"), 254),
    area: line(formData.get("area"), 100),
    message: String(formData.get("message") ?? "")
      .trim()
      .slice(0, 5000),
    consent: formData.get("consent") === "on",
  };

  const { contact, enquiryAreas } = await getContent();
  const fallback = `Please call us on ${contact.phone} or email ${contact.email}.`;

  const invalid = validate(fields, enquiryAreas);
  if (invalid) return { status: "error", error: invalid, fields };

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
  if (!apiKey || !from || !turnstileSecret) {
    console.error("Contact form: RESEND_API_KEY, CONTACT_FROM_EMAIL or TURNSTILE_SECRET_KEY is not set.");
    return { status: "error", error: `Sorry, the form isn't working right now. ${fallback}`, fields };
  }

  if (!(await passedBotCheck(String(formData.get("cf-turnstile-response") ?? ""), turnstileSecret))) {
    return {
      status: "error",
      error: `The security check didn't go through. Please wait a moment and try again, or call us on ${contact.phone}.`,
      fields,
    };
  }

  const resend = new Resend(apiKey);
  const { name, phone, email, area, message } = fields;
  // Saved for the enquiries list in the admin area, and emailed to the firm.
  // If one of the two fails, the firm still has the enquiry, so the visitor
  // is told it was sent.
  const saving = saveEnquiry({ name, phone, email, area, message });
  const emailed = send(resend, "enquiry", {
    from,
    to: process.env.CONTACT_TO_EMAIL || contact.email,
    // Replying to the email goes straight to the visitor.
    replyTo: email || undefined,
    subject: `Consultation request from ${name}${area ? `: ${area}` : ""}`,
    text: [
      "New consultation request from the website.",
      "",
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Email: ${email || "Not given"}`,
      `Area: ${area || "Not specified"}`,
      "",
      "Message:",
      message || "(No message)",
      "",
      "The sender consented to their details being used to respond to this enquiry (POPIA).",
      ...(process.env.DATABASE_URL ? ["", `All enquiries: ${siteUrl}/admin/enquiries`] : []),
    ].join("\n"),
  });
  const [saved, sent] = await Promise.all([saving, emailed]);
  if (!saved && !sent) return { status: "error", error: `Sorry, your message could not be sent. ${fallback}`, fields };

  if (email) {
    // Sent after the response so the form doesn't wait for it. If it fails, the
    // enquiry has still reached the firm, so the visitor still sees success.
    // It contains nothing the visitor typed, so the form can't be used to send
    // other people arbitrary text from the firm's domain.
    const fromAddress = from.match(/<([^>]+)>/)?.[1] ?? from;
    after(() =>
      send(resend, "confirmation", {
        from: `${firm.shortName} <${fromAddress}>`,
        to: email,
        replyTo: contact.email,
        subject: `Thank you for contacting ${firm.shortName}`,
        text: [
          `Thank you for contacting ${firm.shortName}.`,
          "",
          "We have received your consultation request and will contact you to arrange a time that suits you.",
          "",
          `If your matter is urgent, please call us on ${contact.phone}. Our office hours are ${contact.hours}.`,
          "",
          "Kind regards",
          firm.name,
          contact.address,
          `${contact.phone} | ${contact.email}`,
        ].join("\n"),
      }),
    );
  }
  return { status: "sent" };
}
