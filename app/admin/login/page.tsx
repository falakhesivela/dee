import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/LoginForm";
import { noticeError, SignInFrame } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Sign in" };

async function LinkProblem({ searchParams }: { searchParams: PageProps<"/admin/login">["searchParams"] }) {
  const { link } = await searchParams;
  if (link !== "expired") return null;
  return (
    <p role="alert" className={noticeError}>
      That sign-in link has expired or has already been used. Enter your email address to get a new one.
    </p>
  );
}

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <SignInFrame>
      <div className="flex flex-col gap-2">
        <h1 className="m-0 font-display text-[30px] leading-[1.15] font-normal text-navy">Sign in</h1>
        <p className="m-0 text-[15.5px] leading-[1.6]">
          Enter your email address and we’ll email you a link to sign in. There’s no password to remember.
        </p>
      </div>
      <Suspense fallback={null}>
        <LinkProblem searchParams={searchParams} />
      </Suspense>
      <LoginForm />
    </SignInFrame>
  );
}
