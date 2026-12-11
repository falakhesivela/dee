import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { signInWithLink } from "@/app/admin/actions";
import { SubmitButton } from "@/components/admin/FormButtons";
import { btnPrimary, SignInFrame } from "@/components/admin/ui";

// Where the link in the sign-in email leads. Signing in takes a button press
// rather than happening when the page opens, because email security scanners
// open links before people do, and that would use the link up.

export const metadata: Metadata = { title: "Sign in" };

async function SignInButton({ searchParams }: { searchParams: PageProps<"/admin/login/verify">["searchParams"] }) {
  const { token } = await searchParams;
  if (typeof token !== "string" || !token) {
    return (
      <p className="m-0 text-[15.5px] leading-[1.6]">
        This link isn’t complete. Make sure you opened the whole link from the email, or{" "}
        <Link href="/admin/login">get a new sign-in link</Link>.
      </p>
    );
  }
  return (
    <form action={signInWithLink} className="flex flex-col gap-4">
      <input type="hidden" name="token" value={token} />
      <p className="m-0 text-[15.5px] leading-[1.6]">Press the button to finish signing in on this device.</p>
      <SubmitButton pendingText="Signing in…" className={`${btnPrimary} min-h-12 w-full`}>
        Sign in
      </SubmitButton>
    </form>
  );
}

export default function VerifyPage({ searchParams }: PageProps<"/admin/login/verify">) {
  return (
    <SignInFrame>
      <h1 className="m-0 font-display text-[30px] leading-[1.15] font-normal text-navy">Sign in</h1>
      <Suspense fallback={<p className="m-0">Loading…</p>}>
        <SignInButton searchParams={searchParams} />
      </Suspense>
    </SignInFrame>
  );
}
