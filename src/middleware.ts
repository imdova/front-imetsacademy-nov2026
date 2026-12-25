import { NextResponse, type NextRequest } from "next/server";

/**
 * Route protection for the authenticated areas (student portal + admin portal).
 *
 * When DATA_SOURCE=api these areas read the signed-in user's data, so an
 * unauthenticated request is redirected to sign-in *here* — doing it in a
 * layout races with the page's own data fetch (which 401s and throws). In mock
 * mode there is no session, so everything stays open for local preview.
 *
 * The admin portal additionally requires the `admin` role. This is a UX gate
 * only: it reads the (unverified) role claim to route people away from a portal
 * they can't use. Real enforcement is server-side — every admin API call goes
 * through the backend's verified JWT `@Roles(Role.Admin)` guard.
 */

/** Reads the `role` claim from a JWT without verifying it (edge-safe). */
function roleFromToken(token: string): string | null {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    const claims = JSON.parse(json) as { role?: unknown };
    return typeof claims.role === "string" ? claims.role : null;
  } catch {
    return null;
  }
}

export function middleware(req: NextRequest) {
  if (process.env.DATA_SOURCE !== "api") return NextResponse.next();

  const path = req.nextUrl.pathname;
  const token = req.cookies.get("imets_at")?.value;

  // Not signed in → send to sign-in, remembering where they were headed.
  if (!token) {
    const url = req.nextUrl.clone();
    url.pathname = "/sign-in";
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }

  // Admin portal is admin-only; route others to the area that fits their role.
  const isAdmin = path === "/admin" || path.startsWith("/admin/");
  if (isAdmin) {
    const role = roleFromToken(token);
    if (role && role !== "admin") {
      const url = req.nextUrl.clone();
      url.pathname = role === "instructor" ? "/instructor" : "/learn";
      url.search = "";
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/learn", "/learn/:path*", "/admin", "/admin/:path*"],
};
