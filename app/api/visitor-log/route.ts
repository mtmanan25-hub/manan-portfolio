import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: NextRequest) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json(
        { error: "Server configuration missing" },
        { status: 500 }
      );
    }

    const body = await request.json();

    const pagePath =
      typeof body.pagePath === "string" &&
      body.pagePath.startsWith("/") &&
      body.pagePath.length <= 2048
        ? body.pagePath
        : "/";

    const forwardedFor = request.headers.get("x-forwarded-for");
    const realIp = request.headers.get("x-real-ip");

    // Use the first IP supplied by the hosting proxy.
    const ipAddress =
      forwardedFor?.split(",")[0]?.trim() ||
      realIp ||
      null;

    const userAgent = request.headers.get("user-agent") || "";

    const deviceType =
      /tablet|ipad/i.test(userAgent)
        ? "tablet"
        : /mobile|android|iphone/i.test(userAgent)
        ? "mobile"
        : "desktop";

    const supabase = createClient(
      supabaseUrl,
      serviceKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    const { error } = await supabase
      .from("visitor_logs")
      .insert({
        ip_address: ipAddress,
        page_path: pagePath,
        referrer:
          typeof body.referrer === "string"
            ? body.referrer.slice(0, 2048)
            : null,
        user_agent: userAgent,
        device_type: deviceType,
      });

    if (error) {
      console.error("Visitor logging failed:", error.message);

      return NextResponse.json(
        { error: "Could not save visitor log" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Invalid request" },
      { status: 400 }
    );
  }
}