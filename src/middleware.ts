import { NextResponse, type NextRequest } from "next/server";

/**
 * Protect the student portal before any rendering runs.
 *
 * When DATA_SOURCE=api the portal reads the signed-in student's data, so an
 * unauthenticated request must be redirected to sign-in *here* — doing it in the
 * layout races with the page's own data fetch (which 401s and throws). In mock
 * mode there is no session, so the portal stays open for local preview.
 */
export function middleware(req: NextRequest) {
  if (process.env.DATA_SOURCE !== "api") return NextResponse.next();

  const hasSession = Boolean(req.cookies.get("imets_at")?.value);
  if (hasSession) return NextResponse.next();

  const url = req.nextUrl.clone();
  url.pathname = "/sign-in";
  url.searchParams.set("next", req.nextUrl.pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/learn", "/learn/:path*"],
};
