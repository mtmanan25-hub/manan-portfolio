import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

export default async function MaintenancePage() {
    await connection();

    const supabase = await createClient();

    const { data: settings } = await supabase
        .from("site_settings")
        .select("maintenance_message, content")
        .maybeSingle();

    const content = (settings?.content || {}) as Record<string, unknown>;
    const maintenanceContent = (content.maintenance || {}) as Record<string, unknown>;
    const title = typeof maintenanceContent.title === "string" && maintenanceContent.title.trim() ? maintenanceContent.title : "We'll be back soon.";
    const description = typeof maintenanceContent.description === "string" && maintenanceContent.description.trim() ? maintenanceContent.description : settings?.maintenance_message || "We are making some improvements. Please check back soon.";

    return (
        <main className="min-h-screen flex items-center justify-center px-6">
            <div className="w-full max-w-2xl text-center">
                <div className="mb-8 text-sm font-mono uppercase tracking-[0.25em] text-[var(--accent)]">
                    Maintenance
                </div>

                <h1 className="text-4xl sm:text-6xl font-semibold tracking-tight">
                    {title}
                </h1>

                <p className="mt-6 text-base sm:text-lg leading-8 text-[var(--muted)] max-w-xl mx-auto">
                    {description}
                </p>

                <div className="mt-10 flex items-center justify-center gap-2 text-sm text-[var(--muted)]">
                    <span className="h-2 w-2 rounded-full bg-[var(--accent)] animate-pulse" />
                    Site maintenance in progress
                </div>
            </div>
        </main>
    );
}