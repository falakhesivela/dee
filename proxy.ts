import { NextResponse, type NextRequest } from "next/server";

// Sends visitors without a session cookie straight to the admin sign-in page.
// This only looks for the cookie; every admin page and action checks the
// session itself (lib/auth.ts), so this isn't what keeps the admin private.

export function proxy(request: NextRequest) {
  if (request.method === "GET" && !request.cookies.has("admin_session")) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
}

export const config = {
  matcher: ["/admin", "/admin/((?!login).*)"],
};
