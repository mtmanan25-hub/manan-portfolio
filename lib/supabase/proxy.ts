import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { hasEnvVars } from "../utils";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  if (!hasEnvVars) {
    return supabaseResponse;
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );

          supabaseResponse = NextResponse.next({ request });

          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims();
  const user = data?.claims;

  const pathname = request.nextUrl.pathname;

  const isAdminRoute = pathname.startsWith("/admin");
  const isAuthRoute = pathname.startsWith("/auth");
  const isApiRoute = pathname.startsWith("/api");
  const isMaintenanceRoute = pathname.startsWith("/maintenance");
  const isNextRoute = pathname.startsWith("/_next");

  /*
   * Protected routes
   */
  const isProtectedRoute =
    isAdminRoute || pathname.startsWith("/protected");

  if (isProtectedRoute && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/login";
    return NextResponse.redirect(url);
  }

  /*
   * Maintenance mode
   *
   * Admin, auth, API, Next.js assets and the maintenance page
   * must remain accessible while maintenance mode is enabled.
   */
  if (
    !isAdminRoute &&
    !isAuthRoute &&
    !isApiRoute &&
    !isMaintenanceRoute &&
    !isNextRoute
  ) {
    const { data: settings } = await supabase
      .from("site_settings")
      .select("maintenance_mode")
      .maybeSingle();

    if (settings?.maintenance_mode === true) {
      const url = request.nextUrl.clone();
      url.pathname = "/maintenance";

      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}