"use client";

import { Suspense, useEffect } from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const VISITOR_KEY = "manan_visitor_id";

function AnalyticsTrackerContent() {
    const pathname = usePathname();

    useEffect(() => {
        async function trackVisitor() {
            try {
                // Exclude admin pages
                if (pathname.startsWith("/admin")) {
                    return;
                }

                // Get or create visitor ID
                let visitorId = localStorage.getItem(VISITOR_KEY);

                if (!visitorId) {
                    visitorId = crypto.randomUUID();
                    localStorage.setItem(VISITOR_KEY, visitorId);
                }

                // Existing analytics: count unique visitors
                if (!sessionStorage.getItem("manan_analytics_counted")) {
                    const supabase = createClient();

                    const { error } = await supabase
                        .from("site_visits")
                        .insert({
                            visitor_id: visitorId,
                            path: pathname,
                            referrer: document.referrer || null,
                            user_agent: navigator.userAgent,
                            device_type: getDeviceType(),
                        });

                    if (error) {
                        console.error("Analytics error:", error);
                    }

                    sessionStorage.setItem(
                        "manan_analytics_counted",
                        "true"
                    );
                }

                // Log every page visit
                const response = await fetch("/api/visitor-log", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        pagePath: pathname,
                        referrer: document.referrer || null,
                    }),
                });

                if (!response.ok) {
                    console.error("Visitor log failed:", response.status);
                }
            } catch (error) {
                console.error("Analytics error:", error);
            }
        }

        trackVisitor();
    }, [pathname]);

    return null;
}

export default function AnalyticsTracker() {
    return (
        <Suspense fallback={null}>
            <AnalyticsTrackerContent />
        </Suspense>
    );
}

function getDeviceType() {
    const width = window.innerWidth;

    if (width < 768) return "mobile";
    if (width < 1024) return "tablet";

    return "desktop";
}